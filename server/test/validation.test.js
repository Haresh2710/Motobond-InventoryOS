import test from "node:test";
import assert from "node:assert/strict";
import { calculateAdjustedLength, escapeRegex, toPositiveNumber, validateReceiptQuantities } from "../src/validation.js";

test("valid receipt returns count, length and total metres", () => {
  assert.deepEqual(validateReceiptQuantities("3", "25"), { count: 3, length: 25, totalMetres: 75 });
});

test("receipt rejects fractional, zero, negative and excessive counts", () => {
  for (const count of [0, -1, 1.5, "2.2", 501, "abc"]) assert.throws(() => validateReceiptQuantities(count, 10), { status: 400 });
});

test("receipt rejects invalid roll lengths", () => {
  for (const length of [0, -5, "", "abc", Infinity]) assert.throws(() => validateReceiptQuantities(1, length), { status: 400 });
});

test("positive number conversion accepts numeric strings and rejects invalid values", () => {
  assert.equal(toPositiveNumber("12.5"), 12.5);
  for (const value of [undefined, null, "", 0, -1, "nope", Infinity]) assert.equal(toPositiveNumber(value), null);
});

test("adjustment increase cannot exceed original roll length", () => {
  assert.equal(calculateAdjustedLength(70, 100, "INCREASE", 20), 90);
  assert.throws(() => calculateAdjustedLength(90, 100, "INCREASE", 11), { status: 400 });
});

test("adjustment decrease cannot make remaining length negative", () => {
  assert.equal(calculateAdjustedLength(70, 100, "DECREASE", 20), 50);
  assert.throws(() => calculateAdjustedLength(10, 100, "DECREASE", 11), { status: 400 });
});

test("adjustment rejects invalid directions and quantities", () => {
  assert.throws(() => calculateAdjustedLength(50, 100, "SIDEWAYS", 5), { status: 400 });
  assert.throws(() => calculateAdjustedLength(50, 100, "INCREASE", 0), { status: 400 });
});

test("search text is escaped before being used as a regular expression", () => {
  assert.equal(escapeRegex("MB-(A)+[1]"), "MB-\\(A\\)\\+\\[1\\]");
});
