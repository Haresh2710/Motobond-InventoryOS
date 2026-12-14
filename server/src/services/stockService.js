import mongoose from "mongoose";
import { Product, Roll, Transaction } from "../models.js";
import {
  calculateAdjustedLength,
  toPositiveNumber,
  validateReceiptQuantities,
} from "../validation.js";
import { withTransaction } from "./session.js";
import { makeCode } from "./codes.js";

const makeCode = prefix => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;

const populatedRolls = query => query.populate("product", "name sku category").populate("vendor", "name");

export async function receiveStock({ productId, vendorId, rollCount, lengthPerRoll, purchaseRef, note }) {
  const quantities = validateReceiptQuantities(rollCount, lengthPerRoll);
  if (!mongoose.isValidObjectId(productId))
    return { error: { status: 400, message: "Choose a valid product." } };
  const { count, length, totalMetres } = quantities;
  if (vendorId && !mongoose.isValidObjectId(vendorId)) return { error: { status: 400, message: "Invalid vendor." } };
  const product = await Product.findById(productId);
  if (!product || !product.active) return { error: { status: 404, message: "Active product not found." } };

  const rolls = Array.from({ length: count }, () => ({
    rollCode: makeCode("MBR"), product: productId, originalLengthM: length,
    remainingLengthM: length, vendor: vendorId || undefined, purchaseRef,
    status: "AVAILABLE"
  }));

  await withTransaction(async session => {
    const created = await Roll.insertMany(rolls, { session });
    await Transaction.create([{
      transactionCode: makeCode("MBT"), type: "RECEIPT", product: productId,
      roll: created[0]._id, vendor: vendorId || undefined, quantityM: count * length,
      note: note || `${count} rolls received`, purchaseRef
    }], { session });
  });

  return { data: { message: `${count} rolls received successfully.`, rollsAdded: count, totalMetres } };
}

// ---- Roll cutting ----
export async function cutRoll({ rollId, cutLengthM, note }) {
  const cut = toPositiveNumber(cutLengthM);
  if (!mongoose.isValidObjectId(rollId) || cut === null)
    return { error: { status: 400, message: "Select a roll and enter a cutting length greater than zero." } };

  let updated;
  await withTransaction(async session => {
    updated = await Roll.findOneAndUpdate(
      { _id: rollId, status: "AVAILABLE", remainingLengthM: { $gte: cut } },
      [{ $set: { remainingLengthM: { $round: [{ $subtract: ["$remainingLengthM", cut] }, 3] } } }],
      { new: true, session }
    );
    if (!updated) throw Object.assign(new Error("Cut length exceeds the selected roll's available length, or the roll is unavailable."), { status: 409 });
    if (updated.remainingLengthM <= 0) {
      updated.status = "DEPLETED";
      await updated.save({ session });
    }
    await Transaction.create([{
      transactionCode: makeCode("MBT"), type: "CUT", product: updated.product,
      roll: updated._id, quantityM: cut, note: note || "Tape cutting"
    }], { session });
  });

  return { data: { message: "Cut recorded and roll balance updated.", roll: await populatedRolls(Roll.findById(updated._id)) } };
}

// ---- Damage reporting ----
export async function reportDamage({ rollId, note }) {
  if (!mongoose.isValidObjectId(rollId)) return { error: { status: 400, message: "Invalid roll." } };

  await withTransaction(async session => {
    const damaged = await Roll.findOneAndUpdate({ _id: rollId, status: "AVAILABLE" }, { status: "DAMAGED" }, { new: true, session });
    if (!damaged) throw Object.assign(new Error("Roll is not available."), { status: 409 });
    await Transaction.create([{
      transactionCode: makeCode("MBT"), type: "DAMAGE", product: damaged.product,
      roll: damaged._id, quantityM: damaged.remainingLengthM, note: note || "Marked as damaged"
    }], { session });
  });

  return { data: { message: "Roll marked as damaged and excluded from available stock." } };
}

// ---- Stock adjustments ----
export async function adjustStock({ rollId, direction, quantityM, note }) {
  if (!mongoose.isValidObjectId(rollId)) {
    return { error: { status: 400, message: "Invalid roll." } };
  }
  const quantity = toPositiveNumber(quantityM);
  if (quantity === null) return { error: { status: 400, message: "Enter an adjustment quantity greater than zero." } };
  if (!note || !note.trim()) {
    return { error: { status: 400, message: "Adjustment reason is required." } };
  }

  let adjustedRoll;
  let newLength;

  await withTransaction(async session => {
    const roll = await Roll.findOne({
      _id: rollId,
      status: "AVAILABLE"
    });

    if (!roll) {
      throw Object.assign(
        new Error("Roll is not available for adjustment."),
        { status: 409 }
      );
    }

    newLength = calculateAdjustedLength(
      roll.remainingLengthM,
      roll.originalLengthM,
      direction,
      quantity
    );

    roll.remainingLengthM = newLength;

    if (newLength === 0) {
      roll.status = "DEPLETED";
    }

    await roll.save({ session });

    adjustedRoll = roll;

    await Transaction.create([{
      transactionCode: makeCode("MBT"),
      type: "ADJUSTMENT",
      product: roll.product,
      roll: roll._id,
      quantityM: quantity,
      note: `${direction === "INCREASE" ? "Increased" : "Decreased"} by ${quantity} m. Reason: ${note.trim()}`
    }], { session });
  });

  return { data: {
    message: "Stock adjustment recorded successfully.",
    rollId: adjustedRoll.rollCode,
    remainingLengthM: newLength,
    status: adjustedRoll.status
  } };
}
