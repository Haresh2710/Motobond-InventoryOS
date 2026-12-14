# Stock Service Refactor Plan

## 1. Proposed Folder Structure

```
server/
└── src/
    ├── services/
    │   ├── stockService.js      # Core stock operations (receive, cut, damage, adjust)
    │   ├── rollService.js       # Roll-specific operations
    │   └── transactionService.js # Transaction creation and management
    ├── models.js                # Mongoose models (unchanged)
    ├── validation.js            # Validation utilities (unchanged)
    ├── server.js                # Route handlers (will delegate to services)
    └── ...                     # Other existing files
```

## 2. Functions to Move

### 2.1 Stock Receiving (`/api/stock/receive`)
**Current location**: Lines 88-114 in `server/src/server.js`
- Input validation with `validateReceiptQuantities`
- Transaction session management
- Roll creation with `Roll.insertMany`
- Transaction creation with `Transaction.create`

**Move to**: `stockService.js` function `receiveStock()`
- Will accept: `productId`, `vendorId`, `rollCount`, `lengthPerRoll`, `purchaseRef`, `note`
- Will return: `{ message, rollsAdded, totalMetres }`

### 2.2 Roll Cutting (`/api/stock/cut`)
**Current location**: Lines 116-142 in `server/src/server.js`
- Input validation with `toPositiveNumber`
- Transaction session management
- Roll balance update with aggregation pipeline
- Transaction creation with `Transaction.create`

**Move to**: `stockService.js` function `cutRoll()`
- Will accept: `rollId`, `cutLengthM`, `note`
- Will return: `{ message, roll }` (updated roll details)

### 2.3 Damage Reporting (`/api/stock/damage`)
**Current location**: Lines 144-160 in `server/src/server.js`
- Transaction session management
- Roll status update to "DAMAGED"
- Transaction creation with `Transaction.create`

**Move to**: `stockService.js` function `reportDamage()`
- Will accept: `rollId`, `note`
- Will return: `{ message }`

### 2.4 Stock Adjustments (`/api/stock/adjust`)
**Current location**: Lines 162-223 in `server/src/server.js`
- Input validation with `toPositiveNumber`
- Transaction session management
- Roll lookup and balance calculation with `calculateAdjustedLength`
- Roll status update (DEPLETED if zero)
- Transaction creation with `Transaction.create`

**Move to**: `stockService.js` function `adjustStock()`
- Will accept: `rollId`, `direction`, `quantityM`, `note`
- Will return: `{ message, rollId, remainingLengthM, status }`

## 3. API Behavior Preservation

- All route signatures will remain identical
- All validation will still occur in the same places (either in routes or moved services)
- All transaction management will be handled by services but maintain the same patterns
- Error responses will maintain the same format and status codes
- All existing tests should continue to pass after refactoring

## 4. Implementation Steps

1. **Create service files** (`stockService.js`, `rollService.js`, `transactionService.js`)
2. **Move business logic** from routes to service functions
3. **Update route handlers** to call service functions instead of containing business logic
4. **Maintain validation** in `validation.js` (pure functions)
5. **Update imports** in `server.js` to use services

## 5. Risks

1. **Breaking changes**: If service function signatures differ from route expectations
2. **Transaction complexity**: Ensuring all operations succeed/rollback correctly
3. **Test coverage**: New service layer requires additional unit tests
4. **Error handling**: Consistent error responses across services

## 6. Testing Strategy

1. **Unit tests** for each service function (new tests in `server/src/services/`)
2. **Integration tests** using existing API tests to verify unchanged behavior
3. **Transaction tests** to ensure rollback behavior works correctly
4. **Validation tests** remain unchanged since they're pure functions

## 7. Dependencies

- No new dependencies required
- Uses existing Mongoose transaction capabilities
- Maintains current validation utilities
- Preserves existing error handling patterns