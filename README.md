# ShopSphere – Mini MERN E-commerce Application

ShopSphere is a full-stack e-commerce web application built with the MERN stack (**MongoDB, Express.js, React.js, Node.js**). It focuses on clean layered backend architecture, feature-based frontend organization, strict server-side validation, and atomic inventory handling without overengineering or unnecessary modules.

> **Demo Walkthrough Video:** [Watch ShopSphere Demo on Google Drive](https://drive.google.com/file/d/1f66eIgLOK5OxZ_wACpeQurJmekdfDI7U/view)

---

## Problem Statement

Small online storefronts need a reliable core workflow—browsing and filtering a catalog, managing a cart, placing Cash on Delivery orders, and letting administrators manage inventory and fulfillment—without the complexity of payment gateways, review engines, or analytics bloat. ShopSphere implements this essential scope with production-minded practices such as server-calculated totals, atomic stock reservation, and role-based access control.

---

## Features & User Workflows

### Customer Workflow
1. **Authentication:** Register a customer account (`/register`), log in (`/login`) with JWT session persistence, and log out safely (clears session & cart). Registration strips any client-supplied `role` field so users cannot self-promote to `admin`.
2. **Browse & Discover:** View paginated products (`/`), search by product name (case-insensitive, regex-escaped), filter by category, and open individual product detail pages (`/products/:id`) with live stock counts.
3. **Shopping Cart:** Add items to cart with stock-capped quantity selectors, update quantities or remove items on `/cart`, and inspect live item counts and subtotals (persisted in `localStorage` via Zustand).
4. **Cash on Delivery Checkout & Orders:** Enter validated shipping details on `/checkout`, place a Cash on Delivery (COD) order, view paginated order history (`/orders`), and inspect individual order details (`/orders/:id`).

### Admin Workflow (`role: 'admin'`)
1. **Manage Products (`/admin/products`):** Create new products (`/admin/products/new`), edit existing products (`/admin/products/:id/edit`), and delete products with confirmation.
2. **Manage Orders (`/admin/orders`):** View all customer orders, filter orders by status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`), and update order statuses. Cancelling an order automatically restores product stock; `delivered` and `cancelled` orders are final.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router DOM v7, Axios, Zustand |
| **Backend** | Node.js, Express 5, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Zod, CORS, dotenv |
| **Database** | MongoDB (3 collections: `users`, `products`, `orders`) |
| **Testing & Tooling** | Jest, Supertest, `mongodb-memory-server`, Postman collection, ESLint, Prettier |

---

## Application Architecture

### Backend (`server/`) – Layered Architecture
Requests flow strictly through separated layers (`routes → controllers → services → models`):
- **`config/`**: Loads and validates environment variables (`env.js`) and manages Mongoose connection lifecycle (`database.js`).
- **`models/`**: Three focused Mongoose schemas with timestamps, validation, references, and query-aligned indexes:
  - **`User`**: `name`, `email` (unique index), `password` (`select: false`, `bcrypt`-hashed via pre-save hook), `role` (`customer` | `admin`).
  - **`Product`**: `name`, `description`, `price`, `category`, `image`, `stock` (integer ≥ 0), indexed on `{ category, createdAt }`, `{ createdAt }`, and `{ name }`.
  - **`Order`**: `user` (ref `User`), `items` (snapshot of `product`, `name`, `image`, `price`, `quantity`), `shippingAddress`, `totalAmount`, `status`, indexed on `{ user, createdAt }` and `{ status, createdAt }`.
- **`validators/`**: Zod schemas validating request bodies and query parameters before controllers execute.
- **`middleware/`**: `protect` and `authorize` for JWT + role checks, `validate` and `validateObjectId` for input sanitization, and centralized `notFound` + `errorHandler` for consistent JSON error envelopes.
- **`controllers/`**: Thin HTTP adapters that forward validated inputs to services and format `{ success, message, data }` responses.
- **`services/`**: All business logic and database operations—including server-side price lookup, total calculation, and atomic `findOneAndUpdate` stock reservation with compensating rollback on failure.
- **`utils/`**: Reusable helpers (`ApiError`, `asyncHandler`/`sendSuccess`, regex escaping + pagination metadata, and database seed script).

### Frontend (`client/`) – Feature-Based Architecture
Data flows cleanly from API to UI (`api → features/hooks/store → components/pages`):
- **`api/axios.js`**: Preconfigured Axios instance with a request interceptor that attaches the Bearer JWT and a response interceptor that clears expired sessions on `401`.
- **`store/`**: Zustand stores (`authStore` and `cartStore`) limited strictly to shared client state persisted in `localStorage`.
- **`features/`**: Domain-grouped API service functions and feature UI components (`auth`, `products`, `cart`, `orders`).
- **`components/`**: Reusable UI primitives (`common/`), navbar/layout shell (`layout/`), and product cards/grid (`products/`).
- **`hooks/`**: `useFetch` (race-condition-safe async fetching) and `useLogout`.
- **`routes/` & `pages/`**: `ProtectedRoute` / `GuestRoute` wrappers and route-level pages for storefront, cart/checkout, customer orders, and admin management.

---

## Folder Structure

```text
shopsphere/
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── common/          # Alert, Button, EmptyState, FormField, Loader, Pagination
│   │   │   ├── layout/          # Layout, Navbar
│   │   │   └── products/        # ProductCard, ProductGrid, ProductImage
│   │   ├── features/
│   │   │   ├── auth/            # AuthForm, authService
│   │   │   ├── cart/            # AddToCart, CartItem, CartSummary, QuantitySelector
│   │   │   ├── orders/          # OrderItemsList, OrderStatusBadge, OrderStatusSelect, ShippingForm, orderService
│   │   │   └── products/        # ProductFilters, ProductForm, productService
│   │   ├── hooks/               # useFetch, useLogout
│   │   ├── pages/               # Public, customer, and admin/ pages
│   │   ├── routes/              # AppRoutes, GuestRoute, ProtectedRoute
│   │   ├── store/               # authStore, cartStore
│   │   ├── utils/               # errors, format
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── postman/
│   │   └── ShopSphere.postman_collection.json
│   ├── src/
│   │   ├── config/              # database.js, env.js
│   │   ├── controllers/         # auth, product, order controllers
│   │   ├── middleware/          # auth.js, errorHandler.js, validate.js
│   │   ├── models/              # User.js, Product.js, Order.js
│   │   ├── routes/              # index.js, auth.routes.js, product.routes.js, order.routes.js
│   │   ├── services/            # auth.service.js, product.service.js, order.service.js
│   │   ├── utils/               # ApiError.js, http.js, query.js, seed.js
│   │   ├── validators/          # auth, product, order Zod schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                   # helpers.js, auth.test.js, product.test.js, order.test.js
│   ├── eslint.config.js
│   └── package.json
├── .env.example
├── .gitignore
├── .prettierrc.json
└── README.md
```

---

## Installation & Setup Instructions

### Prerequisites
- **Node.js** `20.19+`
- **npm** *(on Windows PowerShell, use `npm.cmd` if script execution policy restricts `npm.ps1`)*
- **MongoDB** (local MongoDB Server or MongoDB Atlas connection string; MongoDB Compass can be used to inspect collections)

### 1. Clone and install dependencies
```bash
git clone <your-repo-url>
cd shopsphere
npm --prefix server install
npm --prefix client install
```

### 2. Configure environment variables
Create `server/.env` and `client/.env.local` using the template in [`.env.example`](.env.example).

### 3. Seed the admin account & starter products
```bash
npm --prefix server run seed
```
This creates or promotes the admin user defined by `ADMIN_EMAIL` / `ADMIN_PASSWORD` and inserts 8 sample products if the `products` collection is empty.

Default seeded admin login (from `.env.example`):
- **Email:** `admin@gmail.com`
- **Password:** `admin@123`

### 4. Run the application
Start backend and frontend in two separate terminals:
```bash
# Terminal 1 – API server (http://localhost:5000/api)
npm --prefix server run dev

# Terminal 2 – React frontend (http://localhost:5173)
npm --prefix client run dev
```

*(Note: Both customers and admins sign in from the shared `/login` page. Logging in as an admin reveals **Manage Products** and **Manage Orders** in the top navigation bar.)*

---

## Environment Variables

Copy values from [`.env.example`](.env.example) without committing real secrets.

### Backend (`server/.env`)
| Variable | Description | Example |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment (`development` / `production` / `test`) | `development` |
| `PORT` | HTTP port for the Express server | `5000` |
| `CLIENT_URL` | Allowed CORS origin for the React app | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/shopsphere` |
| `JWT_SECRET` | Secret key used to sign JWTs | `replace-with-a-long-random-string` |
| `JWT_EXPIRES_IN` | Token expiration duration | `1d` |
| `ADMIN_NAME` | Seeded admin display name (`npm run seed`) | `Store Admin` |
| `ADMIN_EMAIL` | Seeded admin email (`npm run seed`) | `admin@gmail.com` |
| `ADMIN_PASSWORD` | Seeded admin password (`npm run seed`) | `admin@123` |

### Frontend (`client/.env.local`)
| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api` |

---

## API Endpoint Documentation

All responses share a consistent envelope:
- **Success**: `{ "success": true, "message?": "...", "data": ... }`
- **Error**: `{ "success": false, "message": "...", "errors?": [{ "field": "...", "message": "..." }] }`

### Health
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns API and database connection status |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Body / Params | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Registers a `customer` user and returns `{ user, token }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticates user and returns `{ user, token }` |
| `GET` | `/api/auth/me` | Protected | Bearer token | Returns the authenticated user profile |

### Products (`/api/products`)
| Method | Endpoint | Access | Body / Query | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/products` | Public | `?search=&category=&page=1&limit=12` | Lists paginated products with search & category filter |
| `GET` | `/api/products/categories` | Public | — | Returns sorted distinct product categories |
| `GET` | `/api/products/:id` | Public | `:id` (ObjectId) | Returns a single product |
| `POST` | `/api/products` | Admin | `{ name, description, price, category, image?, stock }` | Creates a new product |
| `PATCH` | `/api/products/:id` | Admin | Partial product fields | Updates an existing product |
| `DELETE` | `/api/products/:id` | Admin | `:id` (ObjectId) | Deletes a product |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Body / Query | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/orders` | Protected | `{ items: [{ product, quantity }], shippingAddress }` | Places a COD order using server prices & atomic stock updates |
| `GET` | `/api/orders/my` | Protected | `?page=1&limit=10` | Returns the logged-in user's order history |
| `GET` | `/api/orders/:id` | Owner / Admin | `:id` (ObjectId) | Returns order details (`404` if not owner/admin) |
| `GET` | `/api/orders` | Admin | `?status=&page=1&limit=10` | Lists all orders, optionally filtered by status |
| `PATCH` | `/api/orders/:id/status` | Admin | `{ status }` | Updates order status (`pending`, `processing`, `shipped`, `delivered`, `cancelled`) |

---

## Testing Instructions

### 1. Automated Integration Tests (Jest + Supertest + In-Memory MongoDB)
Runs all 10 required workflows without modifying your local database:
```bash
npm --prefix server test
```
Test suites in `server/tests/`:
- `auth.test.js`: Health endpoint (`GET /api/health`), registration, role tampering prevention, duplicate email (`409`), validation (`400`), login, and protected routes (`401`).
- `product.test.js`: Admin create/update/delete, search (including safe regex escaping), category filter, pagination, and RBAC checks (`401`/`403`).
- `order.test.js`: Server-side total calculation (ignoring client prices), duplicate line merging, stock decrement, insufficient stock (`409`), missing product (`404`), shipping validation, user isolation, admin listing/status updates, and stock restoration on cancellation.

### 2. Linting & Production Build
```bash
npm --prefix server run lint
npm --prefix client run lint
npm --prefix client run build
```

### 3. Postman API Testing
1. Ensure MongoDB is running, `server/.env` is configured, and run `npm --prefix server run seed` + `npm --prefix server run dev`.
2. Import [`server/postman/ShopSphere.postman_collection.json`](server/postman/ShopSphere.postman_collection.json) into Postman.
3. Run the collection using Postman's **Collection Runner** in order (`Health` → `1. Auth` → `2. Protected routes` → `3. Products (admin)` → `4. Products (public)` → `5. Orders` → `6. Admin orders` → `7. Authorization checks` → `8. Cleanup`). Built-in test scripts automatically capture tokens/IDs and assert status codes and response payloads.

---

## Screenshots & Demo

**Demo Video:** [Watch ShopSphere Walkthrough (Google Drive)](https://drive.google.com/file/d/1f66eIgLOK5OxZ_wACpeQurJmekdfDI7U/view)

### Storefront (Search, Filter & Product Catalog)
![Storefront](docs/screenshots/storefront.png)

### Product Details
![Product Details](docs/screenshots/product-details.png)

### Shopping Cart
![Shopping Cart](docs/screenshots/cart.png)

### Checkout (Cash on Delivery)
![Checkout](docs/screenshots/checkout.png)

### Order Confirmation & Details
![Order Confirmation](docs/screenshots/order-confirmation.png)

### Admin – Manage Products
![Admin Manage Products](docs/screenshots/admin-products.png)

### Admin – Manage Orders
![Admin Manage Orders](docs/screenshots/admin-orders.png)

---

## AI Development Experience (Code0)

The [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`frigga.code0`) was used inside VS Code across four targeted engineering tasks:

1. **Order Concurrency & Stock Rollback Analysis (`server/src/services/order.service.js`)**
   - **How Code0 helped:** Traced `createOrder`, `reserveStock`, and `restoreStock` to distinguish the upfront `buildOrderLines` check (for friendly validation feedback) from the authoritative per-line atomic `findOneAndUpdate` (`stock: { $gte: quantity }`) guard and compensating `bulkWrite` `$inc` rollback. Also surfaced the limitation that sequential compensating updates are not full ACID transactions if a failure occurs mid-compensation.
   - **Independently verified:** Inspected [order.service.js](server/src/services/order.service.js) and verified the stock reservation, duplicate line merging, and cancellation rollback behavior against [order.test.js](server/tests/order.test.js).
   - **Final outcome:** Confirmed zero-overselling behavior and documented the single-node MongoDB compensating-update trade-off accurately.

2. **Jest & In-Memory MongoDB Setup Explanation (`server/tests/helpers.js`)**
   - **How Code0 helped:** Separated the two configuration options in `setupDatabase()`: `binary: { version: '7.0.14' }` pins `mongodb-memory-server` to a stable LTS binary instead of its `8.3.16` default, while `runtimeAdapters: { os }` avoids `mongodb` v7's dynamic `import('os')` call, which fails inside Jest's CommonJS VM context without a dynamic-import callback.
   - **Independently verified:** Reviewed [helpers.js](server/tests/helpers.js) and executed the full Jest suite (`npm.cmd --prefix server test`) to confirm all test suites connect and pass reliably.
   - **Final outcome:** Clear understanding of the test harness configuration and stable integration test runs across all suites.

3. **Authentication & RBAC Security Audit (`auth.validator.js`, `auth.js`, `product.routes.js`)**
   - **How Code0 helped:** Audited registration validation, JWT verification middleware, and admin product route protection for privilege escalation risks. Confirmed Zod strips unknown `role` properties during registration, `protect` reloads the user record from MongoDB on every request instead of trusting token claims alone, and `authorize('admin')` enforces admin-only writes.
   - **Independently verified:** Checked [auth.validator.js](server/src/validators/auth.validator.js), [auth.js](server/src/middleware/auth.js), and [product.routes.js](server/src/routes/product.routes.js), along with automated RBAC tests (`401`/`403`) in [product.test.js](server/tests/product.test.js).
   - **Final outcome:** Confirmed no privilege-escalation paths exist on public registration or product management endpoints.

4. **Health Check Integration Test Implementation (`server/tests/auth.test.js`)**
   - **How Code0 helped:** Added an integration test verifying `GET /api/health` returns HTTP `200` with `{ success: true, data: { status: 'ok' } }`, and handled the Windows PowerShell `npm.ps1` execution policy error by executing `npm.cmd` cleanly.
   - **Independently verified:** Reviewed the diff in [auth.test.js](server/tests/auth.test.js) and ran the full server test suite (`npm.cmd --prefix server test`) and linter (`npm.cmd --prefix server run lint`).
   - **Final outcome:** All 3 test suites (30 tests total) and ESLint checks pass with zero errors.

---

## Known Limitations

- **Client-side cart persistence**: Cart items live in `localStorage` via Zustand rather than a database collection (to keep the schema strictly to `User`, `Product`, and `Order`). Stock and pricing are always re-verified on the server during checkout.
- **No payment gateway / wishlist / reviews**: Intentionally excluded per project scope; checkout uses Cash on Delivery only.
- **External product images**: Product images use URLs rather than multipart file uploads/cloud storage.
- **Single-node MongoDB compatibility**: Stock reservation uses atomic per-item `findOneAndUpdate` with compensating rollbacks instead of multi-document transactions so it works on standalone MongoDB instances as well as replica sets.
