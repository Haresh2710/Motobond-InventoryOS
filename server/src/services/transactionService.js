import { Transaction } from "../models.js";
import { makeCode } from "./codes.js";

// Creates one or more transaction documents. Pass { session } as the second
// argument to create them inside an existing MongoDB transaction.
export async function createTransactions(docs, options = {}) {
  const { session } = options;
  const createOptions = session ? { session } : {};
  if (Array.isArray(docs)) {
    const withCodes = docs.map(d => ({ ...d, transactionCode: d.transactionCode || makeCode("MBT") }));
    return Transaction.create(withCodes, createOptions);
  }
  return Transaction.create([{ ...docs, transactionCode: docs.transactionCode || makeCode("MBT") }], createOptions);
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
