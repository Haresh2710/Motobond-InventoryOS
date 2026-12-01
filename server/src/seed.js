import "dotenv/config";
import mongoose from "mongoose";
import { Product, Vendor, Roll, Transaction } from "./models.js";

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  // Clear only this application's collections so the demo data is repeatable.
  await Promise.all([Product.deleteMany({}), Vendor.deleteMany({}), Roll.deleteMany({}), Transaction.deleteMany({})]);

  const products = await Product.insertMany([
    { name: "Premium BOPP Packaging Tape", sku: "MB-BOPP-048", category: "Packaging Tape", type: "BOPP", widthMm: 48, thicknessMm: 0.045, brand: "Motobond Pro", standardRollLengthM: 100, purchasePrice: 12.5, sellingPrice: 18, minStockM: 250 },
    { name: "Industrial Double Sided Tape", sku: "MB-DS-012", category: "Double Sided", type: "Acrylic", widthMm: 12, thicknessMm: 0.12, brand: "Motobond Pro", standardRollLengthM: 50, purchasePrice: 28, sellingPrice: 39, minStockM: 150 },
    { name: "General Purpose Masking Tape", sku: "MB-MSK-024", category: "Masking Tape", type: "Crepe Paper", widthMm: 24, thicknessMm: 0.13, brand: "Motobond", standardRollLengthM: 50, purchasePrice: 16, sellingPrice: 24, minStockM: 200 },
    { name: "PVC Electrical Insulation Tape", sku: "MB-PVC-019", category: "Electrical Tape", type: "PVC", widthMm: 19, thicknessMm: 0.15, brand: "Motobond Electrical", standardRollLengthM: 20, purchasePrice: 9, sellingPrice: 14, minStockM: 100 },
    { name: "Foam Mounting Tape", sku: "MB-FOAM-018", category: "Mounting Tape", type: "PE Foam", widthMm: 18, thicknessMm: 1, brand: "Motobond Pro", standardRollLengthM: 10, purchasePrice: 32, sellingPrice: 48, minStockM: 80 }
  ]);
  const vendors = await Vendor.insertMany([
    { name: "Sri Balaji Industrial Supplies", contactPerson: "Arun Kumar", email: "sales@sribalaji.example", phone: "+91 90000 10001", address: "Chennai, Tamil Nadu" },
    { name: "Metro Adhesive Distributors", contactPerson: "Priya S", email: "orders@metroad.example", phone: "+91 90000 10002", address: "Ambattur, Chennai" },
    { name: "Southern Polymer Traders", contactPerson: "Karthik R", email: "contact@southernpoly.example", phone: "+91 90000 10003", address: "Coimbatore, Tamil Nadu" }
  ]);

  const demoRolls = [
    [0, 100, vendors[0]._id], [0, 100, vendors[0]._id], [0, 100, vendors[1]._id],
    [0, 65, vendors[1]._id], [1, 50, vendors[0]._id], [1, 50, vendors[2]._id],
    [2, 50, vendors[1]._id], [2, 50, vendors[1]._id], [3, 20, vendors[2]._id],
    [4, 10, vendors[0]._id]
  ];
  const rolls = await Roll.insertMany(demoRolls.map(([index, length, vendor], i) => ({
    rollCode: `MBR-DEMO-${String(i + 1).padStart(3, "0")}`,
    product: products[index]._id, originalLengthM: length, remainingLengthM: length,
    vendor, purchaseRef: `DEMO-PO-${String(i + 1).padStart(3, "0")}`, status: "AVAILABLE"
  })));
  await Transaction.insertMany(rolls.map((roll, i) => ({
    transactionCode: `MBT-DEMO-${String(i + 1).padStart(3, "0")}`,
    type: "RECEIPT", product: roll.product, roll: roll._id, vendor: roll.vendor,
    quantityM: roll.originalLengthM, purchaseRef: roll.purchaseRef, note: "Seeded demonstration opening stock",
    createdAt: new Date(Date.now() - (rolls.length - i) * 3600000)
  })));
  console.log(`Seed complete: ${products.length} products, ${vendors.length} vendors, ${rolls.length} rolls.`);
  await mongoose.disconnect();
}
seed().catch(async error => { console.error(error); await mongoose.disconnect(); process.exit(1); });
