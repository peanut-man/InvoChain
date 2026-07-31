# Modules

## Client Shell

### Purpose
Bootstraps the React application, Redux store, routing, error handling, theme state, and toast notifications.

### Important Files
- [client/src/main.jsx](../client/src/main.jsx)
- [client/src/App.jsx](../client/src/App.jsx)
- [client/src/store.js](../client/src/store.js)

### Public Interfaces
- React app mount point in `main.jsx`.
- `App` component in `App.jsx`.
- Redux store in `store.js`.

### Dependencies
- Internal: auth and invoice slices, context providers, navigation, pages.
- External: React, React Router, Redux Toolkit.

### Safe Files to Modify
- Page components, styling, and low-risk UI composition files.

### Sensitive/Core Files
- `App.jsx`, `store.js`, and route protection logic.

### Extension Points
- Additional routes, new Redux slices, global providers, and layout shell changes.

## Components

### Purpose
Shared UI primitives and shell components used across pages.

### Important Files
- [client/src/components/Navigation.jsx](../client/src/components/Navigation.jsx)
- [client/src/components/ErrorBoundary.jsx](../client/src/components/ErrorBoundary.jsx)
- [client/src/components/Toast.jsx](../client/src/components/Toast.jsx)

### Public Interfaces
- `Navigation`, `ErrorBoundary`, and `Toast` React components.

### Dependencies
- Internal: auth slice, theme context, toast context, router state.
- External: React, React Router, React Redux.

### Safe Files to Modify
- Presentational details, labels, and small UX adjustments.

### Sensitive/Core Files
- `Navigation.jsx` because it controls logout/navigation flow.

### Extension Points
- Mobile navigation, global alerts, and visual system refinements.

## Context

### Purpose
Cross-cutting UI state for theme toggling and toast notifications.

### Important Files
- [client/src/context/ThemeContext.jsx](../client/src/context/ThemeContext.jsx)
- [client/src/context/ToastContext.jsx](../client/src/context/ToastContext.jsx)

### Public Interfaces
- `DarkModeProvider`, `useDarkMode`.
- `ToastProvider`, `useToast`.

### Dependencies
- Internal: `Toast` component.
- External: React context and hooks.

### Safe Files to Modify
- Toast appearance, provider behavior, and theme wiring.

### Sensitive/Core Files
- Provider values and hook contracts.

### Extension Points
- Persisted theme preferences, stacking behavior, and richer notification types.

## Auth Feature

### Purpose
Redux state and API helpers for registration, login, and logout.

### Important Files
- [client/src/features/auth/authService.js](../client/src/features/auth/authService.js)
- [client/src/features/auth/authSlice.js](../client/src/features/auth/authSlice.js)

### Public Interfaces
- `register`, `login`, `logout`, and `reset` in the auth slice.
- Default-exported auth service.

### Dependencies
- Internal: server `/api/auth` routes.
- External: Axios, Redux Toolkit.

### Safe Files to Modify
- Form submission handling and non-breaking state updates.

### Sensitive/Core Files
- Async thunk behavior, because it drives authentication state and route gating.

### Extension Points
- Session persistence, user refresh flow, and automatic rehydration.

## Invoice Feature

### Purpose
Redux state and invoice API helpers for list, create, delete, and status updates.

### Important Files
- [client/src/features/invoices/invoiceService.js](../client/src/features/invoices/invoiceService.js)
- [client/src/features/invoices/invoiceSlice.js](../client/src/features/invoices/invoiceSlice.js)

### Public Interfaces
- `createInvoice`, `getInvoices`, `deleteInvoice`, `updateInvoiceStatus`, and `reset`.

### Dependencies
- Internal: server `/api/invoices` routes, inventory service, invoice pages.
- External: Axios, Redux Toolkit.

### Safe Files to Modify
- Reducer UI-state handling and thunk error handling.

### Sensitive/Core Files
- Status-update logic and state normalization.

### Extension Points
- Analytics, filters, invoice detail views, and additional workflow actions.

## Generic Services

### Purpose
Axios helpers for inventory and broader planned API integrations.

### Important Files
- [client/src/services/api.js](../client/src/services/api.js)
- [client/src/services/inventoryService.js](../client/src/services/inventoryService.js)

### Public Interfaces
- `api` Axios instance and service objects exported from `api.js`.
- Inventory CRUD helpers in `inventoryService.js`.

### Dependencies
- Internal: current backend routes only partially match `api.js`.
- External: Axios, browser `localStorage`, `crypto.randomUUID`.

### Safe Files to Modify
- Base URL handling, request headers, and narrow inventory calls.

### Sensitive/Core Files
- `api.js` because it centralizes request behavior and currently contains planned-but-unimplemented endpoints.

### Extension Points
- New resource modules, shared interceptors, and environment-driven API base URLs.

## Pages

### Purpose
Route-level screens for login, registration, dashboard, invoices, and inventory.

### Important Files
- [client/src/pages/Login.jsx](../client/src/pages/Login.jsx)
- [client/src/pages/Register.jsx](../client/src/pages/Register.jsx)
- [client/src/pages/Dashboard.jsx](../client/src/pages/Dashboard.jsx)
- [client/src/pages/Invoices.jsx](../client/src/pages/Invoices.jsx)
- [client/src/pages/Inventory.jsx](../client/src/pages/Inventory.jsx)

### Public Interfaces
- Page components rendered by React Router.

### Dependencies
- Internal: Redux slices, service modules, toast context, router hooks.
- External: React Router, React Redux.

### Safe Files to Modify
- Form layout, table rendering, and localized UI logic.

### Sensitive/Core Files
- `Invoices.jsx` and `Dashboard.jsx` because they encode workflow assumptions and business metrics.

### Extension Points
- Filters, detail drawers, inline edits, analytics panels, and progressive disclosure.

## Server Entry and Configuration

### Purpose
Starts the Express API and establishes the database connection.

### Important Files
- [server/server.js](../server/server.js)
- [server/config/db.js](../server/config/db.js)

### Public Interfaces
- Root health response at `GET /`.
- Mongo connection via `connectDB()`.

### Dependencies
- Internal: route modules.
- External: Express, CORS, cookie-parser, dotenv, Mongoose.

### Safe Files to Modify
- Non-breaking startup configuration and logging.

### Sensitive/Core Files
- `server.js` and `db.js` because they determine service availability.

### Extension Points
- Additional middleware, request logging, and deployment-specific configuration.

## Middleware

### Purpose
JWT verification and request authorization.

### Important Files
- [server/middleware/authMiddleware.js](../server/middleware/authMiddleware.js)

### Public Interfaces
- `protect` middleware.

### Dependencies
- Internal: `User` model.
- External: `jsonwebtoken`.

### Safe Files to Modify
- None without careful auth-flow review.

### Sensitive/Core Files
- `protect` controls access to every protected route.

### Extension Points
- Role-based authorization, request scoping, and token refresh policies.

## Controllers

### Purpose
Encapsulate request handling for auth, inventory, and invoices.

### Important Files
- [server/controllers/authController.js](../server/controllers/authController.js)
- [server/controllers/inventoryController.js](../server/controllers/inventoryController.js)
- [server/controllers/invoiceController.js](../server/controllers/invoiceController.js)

### Public Interfaces
- Route handler functions exported from each controller.

### Dependencies
- Internal: models and middleware-assigned `req.user`.
- External: bcryptjs, jsonwebtoken, express-async-handler.

### Safe Files to Modify
- Request validation and response shaping, if the contract is preserved.

### Sensitive/Core Files
- Invoice status transitions and stock mutation logic.

### Extension Points
- Additional invoice actions, reporting, notifications, and audit trails.

## Services

### Purpose
Contain domain orchestration, cross-model workflows, and reusable business logic extracted from controllers.

### Important Files
- [server/services/authService.js](../server/services/authService.js)
- [server/services/tokenService.js](../server/services/tokenService.js)
- [server/services/userService.js](../server/services/userService.js)
- [server/services/invoiceService.js](../server/services/invoiceService.js)
- [server/services/stockService.js](../server/services/stockService.js)
- [server/services/inventoryService.js](../server/services/inventoryService.js)

### Public Interfaces
- `registerUser`, `loginUser`, and `getCurrentUser` in `authService`.
- `createAuthToken`, `setAuthCookie`, and `clearAuthCookie` in `tokenService`.
- `sanitizeUser`, `findUserByEmail`, `findUserByGstin`, and `createUser` in `userService`.
- `getInvoicesForUser`, `getInvoiceForUser`, `getBuyerByGstin`, `createInvoice`, `updateInvoiceStatus`, `updateInvoice`, and `deleteInvoice` in `invoiceService`.
- `reserveInventoryForInvoice`, `releaseReservedStockOnAccept`, and `restoreReservedStock` in `stockService`.
- `getInventoryForUser`, `addItem`, `updateItem`, and `deleteItem` in `inventoryService`.

### Dependencies
- Internal: models and request-context data passed from controllers.
- External: jsonwebtoken, Mongoose via models, cookie settings on the response object.

### Safe Files to Modify
- New workflow helpers and domain-specific service functions.

### Sensitive/Core Files
- `authService.js`, `tokenService.js`, `invoiceService.js`, `stockService.js`, and `inventoryService.js` because they define the core domain contracts now used by controllers.

### Extension Points
- Invoice workflow services, inventory workflow services, and shared domain utilities.

## Models

### Purpose
MongoDB document schemas for users, inventory, and invoices.

### Important Files
- [server/models/User.js](../server/models/User.js)
- [server/models/Inventory.js](../server/models/Inventory.js)
- [server/models/Invoice.js](../server/models/Invoice.js)

### Public Interfaces
- Mongoose models: `User`, `Inventory`, and `Invoice`.

### Dependencies
- External: Mongoose, bcryptjs.

### Safe Files to Modify
- Additive schema fields with migration awareness.

### Sensitive/Core Files
- Enum values, required fields, and password hashing hooks.

### Extension Points
- Audit metadata, invoice numbering, and richer relationships.

## Routes

### Purpose
Map URLs to controllers and middleware.

### Important Files
- [server/routes/authRoutes.js](../server/routes/authRoutes.js)
- [server/routes/inventoryRoutes.js](../server/routes/inventoryRoutes.js)
- [server/routes/invoiceRoutes.js](../server/routes/invoiceRoutes.js)

### Public Interfaces
- `/api/auth/*`, `/api/inventory/*`, and `/api/invoices/*`.

### Dependencies
- Internal: controllers and `protect` middleware.

### Safe Files to Modify
- New endpoint registration, provided the controller contract exists.

### Sensitive/Core Files
- Route paths and method alignment with the client.

### Extension Points
- Versioning, new resource groups, and role-specific routes.

## Validation

### Purpose
Validate request shape and payload constraints before controller and service execution.

### Important Files
- [server/middleware/validationMiddleware.js](../server/middleware/validationMiddleware.js)
- [server/validators/authValidators.js](../server/validators/authValidators.js)
- [server/validators/invoiceValidators.js](../server/validators/invoiceValidators.js)
- [server/validators/inventoryValidators.js](../server/validators/inventoryValidators.js)

### Public Interfaces
- `validateRequest` middleware.
- Route-specific validator arrays for auth, invoice, and inventory operations.

### Dependencies
- Internal: route definitions and controller entry points.
- External: express-validator.

### Safe Files to Modify
- Field-level requirements and payload format rules.

### Sensitive/Core Files
- Validators tied to create and update workflows because they define the accepted API contract.

### Extension Points
- Shared reusable validators and stricter domain-specific constraints.

## Testing

### Purpose
Provide fast, dependency-light regression coverage for service orchestration and request validation.

### Important Files
- [server/tests/authService.test.js](../server/tests/authService.test.js)
- [server/tests/invoiceService.test.js](../server/tests/invoiceService.test.js)
- [server/tests/inventoryService.test.js](../server/tests/inventoryService.test.js)
- [server/tests/validation.test.js](../server/tests/validation.test.js)
- [server/tests/testUtils.js](../server/tests/testUtils.js)

### Public Interfaces
- Node.js built-in test runner via `npm test` in the server package.

### Dependencies
- Internal: services, validators, and test utilities.
- External: Node.js `node:test` and `node:assert/strict`.

### Safe Files to Modify
- Additional regression cases and helper utilities.

### Sensitive/Core Files
- The service and validator tests because they encode the current contract expectations.

### Extension Points
- Controller integration tests, error-path coverage, and route-level HTTP tests.
