# Testing Notes

## Unit tests

Run from the repository root:

```bash
npm test
```

The `server/test/validation.test.js` suite checks receipt quantities, positive numeric inputs, adjustment boundaries, and safe search-pattern escaping.

## Manual workflow checklist

Record the date, test data, expected result, actual result, and screenshot for each item when performing the check in the running application.

- [ ] Create or update a product.
- [ ] Create or update a vendor.
- [ ] Receive one or more rolls and confirm the total received length.
- [ ] Cut a roll and confirm its remaining length.
- [ ] Attempt an over-cut and confirm the operation is rejected.
- [ ] Mark a roll as damaged and confirm it is excluded from available stock.
- [ ] Adjust a roll up and down within its allowed limits.
- [ ] Confirm each stock movement appears in transaction history.
- [ ] Confirm the dashboard and low-stock list reflect the resulting stock.

Do not mark a checklist item as passed until it has actually been run and observed.
