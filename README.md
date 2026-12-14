# Motobond InventoryOS

A MERN-stack inventory management system designed for Motobond Industries to manage industrial adhesive tape products, individual rolls, stock movements, vendors, and inventory levels.

Motobond InventoryOS provides a public company landing page, an employee workspace, and an admin command center. It maintains roll-level traceability so that every physical tape roll can be tracked throughout its lifecycle.

## Features

### 1. Company Landing Page

- Company introduction and industrial tape solutions.
- Product categories and industry information.
- Company capabilities and contact/enquiry information.
- Navigation and responsive layout.

### 2. Employee Workspace

- View products and available inventory.
- Search and inspect individual rolls.
- Receive new stock from vendors.
- Record tape cutting and consumption.
- Report damaged rolls.
- Adjust remaining roll quantities.
- View stock movement history.

### 3. Admin Command Center

- Dashboard with inventory statistics.
- Active product and available roll counts.
- Total available tape length and inventory value.
- Low-stock watchlist.
- Recent stock movements.
- Product management.
- Vendor management and purchase history.
- Access to inventory and roll-level operations.

### 4. Roll-Level Inventory Tracking

- Each received physical roll gets a unique roll ID.
- Original and remaining lengths are tracked separately.
- Cutting operations update the remaining length of the selected roll.
- Over-cutting beyond the available length is prevented.
- Damaged and depleted rolls are excluded from available inventory.
- Stock adjustments are recorded in transaction history.

### 5. Inventory and Data Management

- Product and vendor records stored in MongoDB.
- Individual roll records for traceability.
- Stock receipts, cuts, damage reports, and adjustments recorded as transactions.
- Backend validation and error handling.
- MongoDB transactions used for stock operations.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| HTTP Client | Axios |
| Icons | Lucide React |
| Development | npm, Nodemon, Git |

## Project Structure

```text
Motobond-InventoryOS/
│
├── client/
│   ├── public/
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── services/
│   │   │   ├── codes.js
│   │   │   ├── rollService.js
│   │   │   ├── session.js
│   │   │   ├── stockService.js
│   │   │   └── transactionService.js
│   │   ├── models.js
│   │   ├── seed.js
│   │   ├── server.js
│   │   └── validation.js
│   ├── test/
│   │   └── validation.test.js
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Haresh2710/Motobond-InventoryOS.git
cd Motobond-InventoryOS
```

### 2. Install Dependencies

Install the project dependencies:

```bash
npm run install:all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Use the following configuration:

```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/motobond_inventory?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

Replace `USERNAME`, `PASSWORD`, and the MongoDB cluster address with your own MongoDB Atlas database credentials.

Do not commit `.env` files or expose database credentials.

### 4. Configure the Frontend

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 5. Start the Application

From the project root, run:

```bash
npm run dev
```

The application will be available at:

| Service | URL |
|---|---|
| Company Landing Page | http://localhost:5173 |
| Employee Workspace | http://localhost:5173/employee/inventory |
| Admin Command Center | http://localhost:5173/admin |
| Backend API | http://localhost:5000 |
| API Health Check | http://localhost:5000/api/health |

## Production Build

To generate the frontend production build:

```bash
npm run build --prefix client
```

The generated production files are placed in:

```text
client/dist/
```

## Database Notes

The application uses MongoDB to store products, vendors, individual rolls, and stock transactions.

The seed script is available in the server package.

**Warning:** Running the seed script may clear existing Motobond collections and recreate sample data. Back up important data before using it.

## Security and Configuration

- Database credentials are stored in environment variables.
- Environment files are excluded from Git using `.gitignore`.
- Sample environment configurations are provided in `server/.env.example` and `client/.env.example`.
- JSON request bodies are limited to 1 MB.
- CORS accepts configured frontend origins.
- Basic browser security headers are configured.
- The Express framework signature header is disabled.
- The assignment version intentionally does not include authentication, as specified in the project requirements.

## SEO

The frontend includes:

- Page titles and metadata.
- `robots.txt`.
- `sitemap.xml`.
- Route-specific metadata.

## Automated Tests

Run the inventory-rule unit tests from the project root:

```bash
npm test
```

The tests use Node.js's built-in test runner and cover:

- Receipt roll-count boundaries (whole numbers from 1 to 500).
- Positive numeric input validation.
- Receipt total-metre calculation.
- Stock adjustment increase/decrease boundaries.
- Escaping search text before constructing a regular expression.

**Test result:** 8/8 existing server validation tests passed during the refactoring work.

These are unit tests for pure business rules. They do not replace end-to-end tests against a live MongoDB database.

## API and Input Safeguards

- JSON request bodies are limited to 1 MB.
- CORS accepts configured `CLIENT_URL` origins. Separate multiple origins with commas.
- Product search treats user input as literal text rather than executable regular-expression syntax.
- Receipt counts must be whole numbers between 1 and 500.
- Length and adjustment quantities must be finite positive numbers.
- Mongoose validation and invalid ObjectId errors are returned as client errors.

For production deployments, set `CLIENT_URL` to the exact frontend origin(s) and keep MongoDB credentials in the hosting provider's environment settings. Never commit `.env` files.

## Code0 AI-Assisted Development

**AI development tool:** Code0 VS Code extension  
**Repository:** Motobond-InventoryOS  
**Task:** Refactor inventory business logic into a dedicated service layer.

### Development Activities

#### 1. Repository Exploration and Planning

- Used Code0 to inspect the existing MERN project structure.
- Reviewed Express routes and existing inventory business logic.
- Created a service-layer refactoring plan before implementation.

#### 2. Service-Layer Implementation

- Created `stockService.js` to handle stock receiving, roll cutting, damage reporting, and stock adjustments.
- Created `rollService.js` for roll retrieval and population.
- Created `transactionService.js` for transaction creation and retrieval.
- Added supporting modules for session handling and code generation.
- Updated `server.js` to delegate inventory operations to dedicated service modules.

#### 3. Debugging and Corrections

- Reviewed generated changes and identified duplicate declarations and import issues.
- Corrected duplicate helper declarations.
- Preserved MongoDB session handling across stock operations.
- Ensured transaction creation forwards the active MongoDB session.
- Removed unused imports and helper functions.

#### 4. Independent Code Review

- Reviewed imports and exports across the service modules.
- Checked that existing API routes and response contracts were preserved.
- Reviewed transaction consistency across stock operations.
- Verified the roll retrieval route retained its existing filters, sorting, population, and result limit.

### Verification Results

| Verification | Result |
|---|---|
| Existing server validation tests | 8/8 passed |
| Service imports and exports | Reviewed |
| Duplicate declarations | Corrected |
| Transaction session handling | Reviewed |
| API route preservation | Reviewed |
| Application startup | Verified |
| Dashboard loading | Verified |
| GitHub Pull Request | Successfully merged |
| GitHub checks | 2 successful checks |

### Developer Contribution

Code0 assisted with repository exploration, implementation, and debugging.

The developer reviewed the generated changes, corrected identified issues, executed the available tests, verified application startup, and completed the GitHub Pull Request and merge process.

## GitHub Development History

The service-layer refactoring was developed in a dedicated branch and merged into the main branch through a Pull Request.

- **Repository:** [Haresh2710/Motobond-InventoryOS](https://github.com/Haresh2710/Motobond-InventoryOS)
- **Pull Request:** [#1 – Refactor inventory business logic into service layer](https://github.com/Haresh2710/Motobond-InventoryOS/pull/1)
- **Feature branch:** `code0/stock-service-refactor`
- **Merge commit:** `4f27210`
- **Status:** Merged into `main`
- **Checks:** 2 successful checks

## Known Limitations

- Authentication and role-based authorization are not implemented. The employee and admin areas are separate application workspaces, not security boundaries. Do not expose this deployment to sensitive production data until authentication and authorization are added.
- Automated coverage currently focuses on inventory business rules. Database integration, browser end-to-end, concurrency, and deployment smoke tests should be added before production use.
- MongoDB transactions require a replica set or sharded cluster. MongoDB Atlas supports this configuration.

## Assessment Evidence

The following evidence should be maintained for the development assessment:

- Code0 repository exploration and planning screenshots.
- Code0 service implementation activity.
- Code0 debugging and correction activity.
- Final code review evidence.
- Test execution output.
- GitHub Pull Request #1 and successful merge confirmation.
- Vercel deployment status.
- Application screenshots demonstrating inventory workflows.

All evidence should represent actual development activities and verified results.

## Project Purpose

Motobond InventoryOS was developed to demonstrate how a real-world industrial inventory workflow can be managed using the MERN stack.

The system focuses on individual roll tracking, accurate stock calculations, vendor records, inventory visibility, and traceable stock movements.

## Author

**Haresh S.**

GitHub: [Haresh2710](https://github.com/Haresh2710)
