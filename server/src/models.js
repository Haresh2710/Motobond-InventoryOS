import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  category: { type: String, default: "Industrial Tape" },
  type: { type: String, default: "" },
  widthMm: { type: Number, default: 0, min: 0 },
  thicknessMm: { type: Number, default: 0, min: 0 },
  brand: { type: String, default: "" },
  manufacturer: { type: String, default: "Motobond Industries" },
  standardRollLengthM: { type: Number, default: 100, min: 0 },
  purchasePrice: { type: Number, default: 0, min: 0 },
  sellingPrice: { type: Number, default: 0, min: 0 },
  minStockM: { type: Number, default: 100, min: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  contactPerson: String, email: String, phone: String, address: String,
  active: { type: Boolean, default: true }
}, { timestamps: true });

const rollSchema = new mongoose.Schema({
  rollCode: { type: String, required: true, unique: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  originalLengthM: { type: Number, required: true, min: 0 },
  remainingLengthM: { type: Number, required: true, min: 0 },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
  purchaseRef: String,
  receivedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ["AVAILABLE", "DEPLETED", "DAMAGED"], default: "AVAILABLE" }
}, { timestamps: true });

const transactionSchema = new mongoose.Schema({
  transactionCode: { type: String, unique: true },
  type: { type: String, enum: ["RECEIPT", "CUT", "DAMAGE", "ADJUSTMENT"], required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  roll: { type: mongoose.Schema.Types.ObjectId, ref: "Roll" },
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor" },
  quantityM: { type: Number, required: true },
  note: String,
  purchaseRef: String,
  performedBy: { type: String, default: "Employee" },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: false });

export const Product = mongoose.model("Product", productSchema);
export const Vendor = mongoose.model("Vendor", vendorSchema);
export const Roll = mongoose.model("Roll", rollSchema);
export const Transaction = mongoose.model("Transaction", transactionSchema);