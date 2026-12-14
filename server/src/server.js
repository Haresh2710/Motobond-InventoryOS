import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import morgan from "morgan";
import { Product, Vendor, Roll, Transaction } from "./models.js";
import { calculateAdjustedLength, escapeRegex, toPositiveNumber, validateReceiptQuantities } from "./validation.js";

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,https://motobond-inventory-os.vercel.app")
  .split(",").map(value => value.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(Object.assign(new Error("Origin is not allowed by CORS."), { status: 403 }));
  }
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const makeCode = prefix => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
const populatedRolls = query => query.populate("product", "name sku category").populate("vendor", "name");

app.get("/api/health", (req,res) => res.json({ status: "ok", app: "Motobond InventoryOS" }));

app.get("/api/products", asyncRoute(async (req,res) => {
  const { search = "", includeInactive = "false" } = req.query;
  const filter = includeInactive === "true" ? {} : { active: true };
  if (search) filter.$or = [{ name: new RegExp(escapeRegex(search), "i") }, { sku: new RegExp(escapeRegex(search), "i") }, { category: new RegExp(escapeRegex(search), "i") }];
  const products = await Product.find(filter).sort({ name: 1 }).lean();
  const ids = products.map(p => p._id);
  const rollStats = await Roll.aggregate([
    { $match: { product: { $in: ids }, status: "AVAILABLE", remainingLengthM: { $gt: 0 } } },
    { $group: { _id: "$product", rolls: { $sum: 1 }, metres: { $sum: "$remainingLengthM" } } }
  ]);
  const stats = new Map(rollStats.map(s => [String(s._id), s]));
  res.json(products.map(p => ({ ...p, stock: stats.get(String(p._id)) || { rolls: 0, metres: 0 } })));
}));

app.post("/api/products", asyncRoute(async (req,res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
}));
app.put("/api/products/:id", asyncRoute(async (req,res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
}));
app.delete("/api/products/:id", asyncRoute(async (req,res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deactivated" });
}));

app.get("/api/vendors", asyncRoute(async (req,res) => res.json(await Vendor.find({ active: true }).sort({ name: 1 }))));
app.post("/api/vendors", asyncRoute(async (req,res) => res.status(201).json(await Vendor.create(req.body))));
app.put("/api/vendors/:id", asyncRoute(async (req,res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!vendor) return res.status(404).json({ message: "Vendor not found" });
  res.json(vendor);
}));
app.delete("/api/vendors/:id", asyncRoute(async (req,res) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  if (!vendor) return res.status(404).json({ message: "Vendor not found" });
  res.json({ message: "Vendor deactivated" });
}));

app.get("/api/rolls", asyncRoute(async (req,res) => {
  const filter = {};
  if (req.query.productId) filter.product = req.query.productId;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.rollCode = new RegExp(escapeRegex(req.query.search), "i");
  res.json(await populatedRolls(Roll.find(filter).sort({ createdAt: -1 }).limit(500)));
}));
app.get("/api/stock/received-count", asyncRoute(async (req, res) => {
  const totalRollsReceived = await Roll.countDocuments({});
  res.json({ totalRollsReceived });
}));

app.post("/api/stock/receive", asyncRoute(async (req,res) => {
  const { productId, vendorId, rollCount, lengthPerRoll, purchaseRef, note } = req.body;
  const quantities = validateReceiptQuantities(rollCount, lengthPerRoll);
  if (!mongoose.isValidObjectId(productId))
    return res.status(400).json({ message: "Choose a valid product." });
  const { count, length, totalMetres } = quantities;
  if (vendorId && !mongoose.isValidObjectId(vendorId)) return res.status(400).json({ message: "Invalid vendor." });
  const product = await Product.findById(productId);
  if (!product || !product.active) return res.status(404).json({ message: "Active product not found." });
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const rolls = Array.from({ length: count }, () => ({
        rollCode: makeCode("MBR"), product: productId, originalLengthM: length,
        remainingLengthM: length, vendor: vendorId || undefined, purchaseRef,
        status: "AVAILABLE"
      }));
      const created = await Roll.insertMany(rolls, { session });
      await Transaction.create([{
        transactionCode: makeCode("MBT"), type: "RECEIPT", product: productId,
        roll: created[0]._id, vendor: vendorId || undefined, quantityM: count * length,
        note: note || `${count} rolls received`, purchaseRef
      }], { session });
    });
  } finally { await session.endSession(); }
  res.status(201).json({ message: `${count} rolls received successfully.`, rollsAdded: count, totalMetres: quantities.totalMetres });
}));

app.post("/api/stock/cut", asyncRoute(async (req,res) => {
  const { rollId, cutLengthM, note } = req.body;
  const cut = toPositiveNumber(cutLengthM);
  if (!mongoose.isValidObjectId(rollId) || cut === null)
    return res.status(400).json({ message: "Select a roll and enter a cutting length greater than zero." });
  const session = await mongoose.startSession();
  let updated;
  try {
    await session.withTransaction(async () => {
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
  } finally { await session.endSession(); }
  res.json({ message: "Cut recorded and roll balance updated.", roll: await populatedRolls(Roll.findById(updated._id)) });
}));

app.post("/api/stock/damage", asyncRoute(async (req,res) => {
  const { rollId, note } = req.body;
  if (!mongoose.isValidObjectId(rollId)) return res.status(400).json({ message: "Invalid roll." });
  const session = await mongoose.startSession();
  let damaged;
  try {
    await session.withTransaction(async () => {
      damaged = await Roll.findOneAndUpdate({ _id: rollId, status: "AVAILABLE" }, { status: "DAMAGED" }, { new: true, session });
      if (!damaged) throw Object.assign(new Error("Roll is not available."), { status: 409 });
      await Transaction.create([{
        transactionCode: makeCode("MBT"), type: "DAMAGE", product: damaged.product,
        roll: damaged._id, quantityM: damaged.remainingLengthM, note: note || "Marked as damaged"
      }], { session });
    });
  } finally { await session.endSession(); }
  res.json({ message: "Roll marked as damaged and excluded from available stock." });
}));

app.post("/api/stock/adjust", asyncRoute(async (req, res) => {
  const { rollId, direction, quantityM, note } = req.body;

  if (!mongoose.isValidObjectId(rollId)) {
    return res.status(400).json({ message: "Invalid roll." });
  }
  const quantity = toPositiveNumber(quantityM);
  if (quantity === null) return res.status(400).json({ message: "Enter an adjustment quantity greater than zero." });

  if (!note || !note.trim()) {
    return res.status(400).json({ message: "Adjustment reason is required." });
  }

  const session = await mongoose.startSession();

  let adjustedRoll;
  let newLength;

  try {
    await session.withTransaction(async () => {
      const roll = await Roll.findOne({
        _id: rollId,
        status: "AVAILABLE"
      }).session(session);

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
  } finally {
    await session.endSession();
  }

  res.json({
    message: "Stock adjustment recorded successfully.",
    rollId: adjustedRoll.rollCode,
    remainingLengthM: newLength,
    status: adjustedRoll.status
  });
}));


app.get("/api/transactions", asyncRoute(async (req,res) => {
  const filter = {};
  if (req.query.type) filter.type = req.query.type;
  if (req.query.productId) filter.product = req.query.productId;
  res.json(await Transaction.find(filter).populate("product", "name sku").populate("roll", "rollCode originalLengthM remainingLengthM").populate("vendor", "name").sort({ createdAt: -1 }).limit(300));
}));

app.get("/api/dashboard", asyncRoute(async (req,res) => {
  const [productCount, rollStats, valueStats, lowStock, recent] = await Promise.all([
    Product.countDocuments({ active: true }),
    Roll.aggregate([{ $match: { status: "AVAILABLE", remainingLengthM: { $gt: 0 } } }, { $group: { _id: null, rolls: { $sum: 1 }, metres: { $sum: "$remainingLengthM" } } }]),
    Roll.aggregate([{ $match: { status: "AVAILABLE", remainingLengthM: { $gt: 0 } } }, { $lookup: { from: "products", localField: "product", foreignField: "_id", as: "p" } }, { $unwind: "$p" }, { $group: { _id: null, value: { $sum: { $multiply: ["$remainingLengthM", "$p.purchasePrice"] } } } }]),
    Product.aggregate([
      { $match: { active: true } },
      { $lookup: { from: "rolls", let: { pid: "$_id" }, pipeline: [{ $match: { $expr: { $and: [{ $eq: ["$product", "$$pid"] }, { $eq: ["$status", "AVAILABLE"] }] } } }, { $group: { _id: null, metres: { $sum: "$remainingLengthM" }, rolls: { $sum: 1 } } }], as: "stock" } },
      { $addFields: { stockMetres: { $ifNull: [{ $arrayElemAt: ["$stock.metres", 0] }, 0] }, stockRolls: { $ifNull: [{ $arrayElemAt: ["$stock.rolls", 0] }, 0] } } },
      { $match: { $expr: { $lte: ["$stockMetres", "$minStockM"] } } },
      { $project: { name: 1, sku: 1, minStockM: 1, stockMetres: 1, stockRolls: 1 } }, { $limit: 12 }
    ]),
    Transaction.find().populate("product", "name sku").populate("roll", "rollCode").sort({ createdAt: -1 }).limit(8)
  ]);
  res.json({
    productCount,
    totalRolls: rollStats[0]?.rolls || 0,
    totalMetres: Math.round((rollStats[0]?.metres || 0) * 100) / 100,
    inventoryValue: Math.round((valueStats[0]?.value || 0) * 100) / 100,
    lowStock, recent
  });
}));

app.get("/api/vendors/:id/purchases", asyncRoute(async (req,res) => {
  res.json(await Transaction.find({ vendor: req.params.id, type: "RECEIPT" }).populate("product", "name sku").populate("roll", "rollCode").sort({ createdAt: -1 }));
}));

app.use((req,res) => res.status(404).json({ message: "API route not found" }));
app.use((err,req,res,next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Request body contains invalid JSON." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large. Maximum size is 1 MB." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid identifier or value supplied." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "That SKU or roll code already exists." });
  }
  console.error(err);
  res.status(err.status || 500).json({
    message: err.status && err.status < 500 ? err.message : "An unexpected server error occurred."
  });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI).then(() => {
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Motobond API running on http://localhost:${PORT}`));
}).catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });