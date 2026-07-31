# Project Memory

## Project Overview
InvoChain is a MERN-style invoice and inventory management application for business-to-business workflows. The current implementation focuses on authentication, inventory CRUD, invoice creation, invoice lifecycle status updates, and dashboard summaries.

## Architecture Summary
- React 19 + Vite client.
- Express + MongoDB + Mongoose server.
- Redux Toolkit for auth and invoice state.
- Cookie-based JWT authentication with a bearer-token fallback in middleware.
- Shared client HTTP configuration now lives in `client/src/services/api.js`.
- Server CORS origin is environment-driven through `CLIENT_ORIGIN`.

## Key Concepts
- Seller and buyer both act on the same invoice record.
- Inventory is reserved when an invoice is created.
- Invoice state and payment state are tracked separately.
- Dashboard numbers are derived from invoice lists in the client.

## Naming Conventions
- Components and pages use PascalCase filenames.
- Redux actions and thunks use camelCase with feature prefixes.
- Mongo models use singular names (`User`, `Inventory`, `Invoice`).
- Server routes are grouped by resource under `/api/*`.

## Coding Conventions
- Functional React components and hooks.
- Controllers are mostly thin and operate directly on Mongoose models.
- Route protection is centralized in `protect` middleware.
- API requests are handled through Axios service modules.

## Design Decisions
- Cookie-based auth is the primary session mechanism.
- The server stores buyer details on the invoice at creation time.
- Inventory reservation happens immediately on invoice creation.
- Payment verification is split into buyer and seller actions.
- Authentication now routes through `server/services/authService.js` and `server/services/tokenService.js` instead of living directly in the controller.
- Invoice orchestration and stock movement now route through `server/services/invoiceService.js` and `server/services/stockService.js`.
- Inventory CRUD now routes through `server/services/inventoryService.js`.
- Request validation now lives in `server/validators/*` and `server/middleware/validationMiddleware.js`.
- Multi-document invoice workflows now use MongoDB sessions when the connection supports transactions.

## Business Rules
- GSTIN is required for registration and invoice lookup.
- A buyer can only accept or reject a `Created` invoice.
- A buyer can only mark payment as paid after acceptance.
- A seller can only verify payment after the buyer has marked it paid.
- Deleting a `Created` invoice restores reserved stock.

## Important Workflows
- Register -> login -> land on dashboard.
- Add inventory -> create invoice from inventory items -> reserve stock.
- Buyer accepts/rejects -> stock is released or restored.
- Buyer marks paid -> seller verifies -> invoice becomes final.

## Database Notes
- `User` stores identity, business profile, GSTIN, phone, and address.
- `Inventory` tracks available quantity and reserved quantity per user.
- `Invoice` stores seller, buyer, GSTIN, copied buyer details, items, status, payment status, and due date.
- Invoice items may reference inventory records, but the invoice also stores a denormalized description and price snapshot.

## API Notes
- Implemented server routes: `/api/auth`, `/api/inventory`, `/api/invoices`.
- The client-side shared service file in `client/src/services/api.js` contains many planned endpoints that are not yet implemented by the current server.
- Current invoice controller supports GSTIN lookup, creation, listing, detail fetch, status updates, and deletion.
- The generic `PUT /api/invoices/:id` update path has been removed; invoice mutations are limited to status updates and deletion.
- Current inventory controller supports list, create, update, and delete.
- Inventory updates are whitelisted to `name`, `description`, `price`, and `quantity`; extra request keys are ignored.

## Authentication Notes
- JWT is issued as an HTTP-only cookie.
- `protect` checks cookie first and then bearer token.
- `getMe` returns the hydrated current user.
- Redux auth state is initialized from `localStorage.user`, but the current auth service does not write the user there during login/register.

## Reusable Utilities
- `client/src/services/api.js` centralizes Axios setup and request interception.
- `client/src/context/ToastContext.jsx` provides toast helpers.
- `server/middleware/authMiddleware.js` is the shared access guard.
- `server/services/authService.js`, `server/services/tokenService.js`, and `server/services/userService.js` are the first service-layer building blocks.
- `server/services/invoiceService.js` and `server/services/stockService.js` now own the invoice workflow and inventory mutation logic.
- `server/services/inventoryService.js` now owns inventory ownership checks and CRUD orchestration.
- `server/middleware/validationMiddleware.js` and the validators folder now protect route inputs.
- `server/tests/*` use Node's built-in test runner with mocked model methods.
- `server/services/invoiceService.js` contains the transaction wrapper used by invoice create/status/delete workflows.

## Environment Notes
- `VITE_API_URL` should point to the backend API base URL, usually `http://localhost:5000/api` in development.
- `CLIENT_ORIGIN` should point to the frontend origin, usually `http://localhost:5173` in development.
- `PORT`, `MONGO_URI`, and `JWT_SECRET` remain required server environment variables.

## Common Pitfalls
- The client-side auth state is session-local unless user persistence is added.
- `ProtectedRoute` depends on Redux state, so a page refresh can redirect even if the JWT cookie still exists.
- `client/src/services/api.js` should not be assumed to match the currently implemented backend surface.
- Invoice status and payment status are separate and can diverge by design.
- The `User` password pre-save hook is now async-only; keep it that way when editing auth-related model logic.
- Invoice workflows now depend on service-layer stock reconciliation; changes in one service can affect stock and payment state together.
- Inventory updates still pass request bodies through to Mongoose updates; future validation should narrow those fields.
- Validation currently guards structure and field types, but service-level business rules still enforce workflow state transitions.
- The repository now has a server-side test suite, so changes to services and validators should be checked with `npm test` in `server`.
- Transactional invoice workflows fall back to non-transactional execution when the database connection is unavailable, which keeps tests runnable but does not imply production safety without MongoDB session support.
- Invoice changes must go through the explicit workflow endpoints; adding a new broad update route would reintroduce the mutation risk removed here.
- Inventory update requests still need to be validated carefully on the client side because only a narrow set of fields is honored by the server.

## Assumptions Discovered During Analysis
- Development runs client on port 5173 and server on port 5000.
- MongoDB is the only external persistent service in the current implementation.
- There are no scheduled jobs or background workers in the repository.
- `VITE_API_URL` is only used by the shared Axios instance in `client/src/services/api.js`.
