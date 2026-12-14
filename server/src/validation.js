/** Shared, side-effect-free inventory validation rules. */
export function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function toPositiveNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function validateReceiptQuantities(rollCount, lengthPerRoll) {
  const count = Number(rollCount);
  const length = toPositiveNumber(lengthPerRoll);
  if (!Number.isInteger(count) || count < 1 || count > 500 || length === null) {
    throw Object.assign(new Error("Enter a whole roll count between 1 and 500 and a length greater than zero."), { status: 400 });
  }
  return { count, length, totalMetres: Math.round(count * length * 1000) / 1000 };
}

export function calculateAdjustedLength(currentLength, originalLength, direction, quantity) {
  const current = Number(currentLength);
  const original = Number(originalLength);
  const amount = toPositiveNumber(quantity);
  if (!Number.isFinite(current) || !Number.isFinite(original) || current < 0 || original <= 0 || current > original) {
    throw Object.assign(new Error("The roll has invalid length data."), { status: 400 });
  }
  if (!["INCREASE", "DECREASE"].includes(direction)) {
    throw Object.assign(new Error("Choose a valid adjustment type."), { status: 400 });
  }
  if (amount === null) {
    throw Object.assign(new Error("Enter an adjustment quantity greater than zero."), { status: 400 });
  }
  const next = direction === "INCREASE" ? current + amount : current - amount;
  if (direction === "INCREASE" && next > original) {
    throw Object.assign(new Error(`Adjustment cannot exceed the original roll length of ${original} m.`), { status: 400 });
  }
  if (direction === "DECREASE" && amount > current) {
    throw Object.assign(new Error(`Cannot decrease more than the remaining ${current} m.`), { status: 400 });
  }
  return Math.round(next * 100) / 100;
}
