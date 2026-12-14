import { Roll } from "../models.js";
import { escapeRegex, toPositiveNumber } from "../validation.js";

export function getRolls({ productId, status, search }) {
  const filter = {};
  if (productId) filter.product = productId;
  if (status) filter.status = status;
  if (search) filter.rollCode = new RegExp(escapeRegex(search), "i");
  return Roll.find(filter).sort({ createdAt: -1 }).limit(500);
}

export const populatedRolls = query => query.populate("product", "name sku category").populate("vendor", "name");

export async function findRollById(id) {
  return Roll.findById(id);
}
