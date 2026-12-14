import { Transaction } from "../models.js";
import { makeCode } from "./codes.js";

// Creates one or more transaction documents; used inside Mongo sessions.
export async function createTransactions(docs) {
  if (Array.isArray(docs)) {
    const withCodes = docs.map(d => ({ ...d, transactionCode: d.transactionCode || makeCode("MBT") }));
    return Transaction.create(withCodes);
  }
  return Transaction.create([{ ...docs, transactionCode: docs.transactionCode || makeCode("MBT") }]);
}

export async function findTransactions({ type, productId, limit = 300 }) {
  const filter = {};
  if (type) filter.type = type;
  if (productId) filter.product = productId;
  return Transaction.find(filter)
    .populate("product", "name sku")
    .populate("roll", "rollCode originalLengthM remainingLengthM")
    .populate("vendor", "name")
    .sort({ createdAt: -1 })
    .limit(limit);
}
