# Motobond InventoryOS

A MERN-stack inventory management application for Motobond Industries. It includes a corporate landing page, an employee workspace and an admin command center. There is deliberately no authentication, in accordance with the assignment brief.

## Features

- Public company landing page and separate employee/admin entry points.
- Product and vendor management (create, edit, deactivate).
- Stock receipt creates a unique database record for every physical roll.
- Roll-level inventory: original length, remaining length, vendor, receipt reference and status.
- Cutting reduces the balance of the selected roll; it does not create a new roll.
- Server-side validation prevents a cut longer than the available roll balance.
- Depleted and damaged rolls are excluded from available stock.
- Stock movement history for receipts, cuts and damage.
- Dashboard metrics and low-stock watchlist are calculated from MongoDB records.
- Responsive layout, page metadata, robots.txt and sitemap.xml.

## Requirements

- Node.js 18+
- MongoDB Atlas (recommended) or a local MongoDB **replica set**.
- npm

> Stock receipt and cutting use MongoDB transactions. A standalone local MongoDB server does not support multi-document transactions. MongoDB Atlas supports them by default.

## Setup

1. Extract this project.
2. Create a MongoDB Atlas cluster and database user.
3. Copy `server/.env.example` to `server/.env`.
4. Set `MONGODB_URI` to your Atlas connection string. Keep the username/password private.
5. From the project root, run:

```bash
npm install
npm run install:all
npm run dev
```

6. Open `http://localhost:5173`.
7. API health check: `http://localhost:5000/api/health`.

## Demonstration order

1. Landing page: `/`
2. Employee inventory: `/employee/inventory`
3. Admin products: `/admin/products` — add at least one product.
4. Admin vendors: `/admin/vendors` — add a vendor.
5. Receive stock: `/employee/receive` — add 2 rolls of 100 metres.
6. Inventory / roll register: verify two unique roll IDs and 200 metres total.
7. Cut tape: `/employee/cut` — choose one 100m roll and cut 35m.
8. Inventory / roll register: verify the same roll now has 65m remaining; roll count remains two.
9. Stock history: `/employee/history` — verify receipt and cut movements.
10. Admin dashboard: `/admin` — verify live totals and low-stock watchlist.
11. Mark a roll damaged via the API (optional): `POST /api/stock/damage`.

## Main API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | List products and computed stock |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Deactivate product |
| GET/POST | `/api/vendors` | List / create vendors |
| PUT/DELETE | `/api/vendors/:id` | Update / deactivate vendor |
| GET | `/api/rolls` | List individual rolls |
| POST | `/api/stock/receive` | Receive rolls |
| POST | `/api/stock/cut` | Cut selected roll |
| POST | `/api/stock/damage` | Mark roll damaged |
| GET | `/api/transactions` | Stock movement history |
| GET | `/api/dashboard` | Live dashboard metrics |
| GET | `/api/vendors/:id/purchases` | Vendor receipt history |

## Environment variables

Backend `server/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
CLIENT_URL=http://localhost:5173
```

Optional frontend `client/.env`:

```env
VITE_API_URL=https://your-deployed-api.example/api
```

## Deployment

- Deploy `server` as a Node web service (Render, Railway, etc.) with `npm install` and `npm start`.
- Add `MONGODB_URI` and `CLIENT_URL` environment variables to the backend service.
- Deploy `client` as a static site (Vercel or Netlify), build command `npm run build`, output directory `dist`.
- Set `VITE_API_URL` to the deployed backend URL ending in `/api`.
- Replace the placeholder domain in `client/public/sitemap.xml` with the real deployed domain.
- Add your real Google Analytics measurement ID only if the company provides one. Google Search Console verification also requires the real deployed domain and verification token.

## AI tools disclosure

Suggested disclosure for the submission (edit it to match the tools actually used):

- AI assistance was used to help scaffold the MERN application, suggest component structure, and review business-rule implementation.
- Prompts focused on roll-level inventory modelling, stock receipt, tape cutting validation, dashboard aggregation, responsive layout and setup documentation.
- All generated code should be reviewed, tested and understood by the developer before submission. Do not claim a feature was tested unless you personally tested it.

## Important limitations / production hardening

- Authentication is intentionally omitted because the assignment explicitly requests no login. Do not expose this demo deployment to sensitive real inventory.
- This is a complete demonstrable assignment MVP, not a hardened ERP. Add role-based access, request rate limiting, audit identity, backups and monitoring before production use.
- The sitemap contains a placeholder domain until deployment.
- No Google Analytics ID has been invented or configured.
