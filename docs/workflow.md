# Workflow

## Startup Sequence

### Frontend
1. `client/src/main.jsx` mounts `App` into `#root`.
2. `App.jsx` wraps the app in `ErrorBoundary`, `DarkModeProvider`, `ToastProvider`, and `BrowserRouter`.
3. `store.js` provides Redux state to the component tree.
4. `MainContent` renders `Navigation` and route definitions for `/login`, `/register`, `/`, `/invoices`, and `/inventory`.
5. `ProtectedRoute` gates the authenticated pages by checking `state.auth.user`.

### Backend
1. `server/server.js` loads environment variables with `dotenv`.
2. Express middleware is registered for JSON bodies, cookies, and CORS with credentials enabled.
3. `connectDB()` opens the MongoDB connection in `server/config/db.js`.
4. Route groups are mounted under `/api/auth`, `/api/invoices`, and `/api/inventory`.
5. The server listens on `PORT` or `5000`.

### HTTP Configuration
1. `client/src/services/api.js` reads `VITE_API_URL` and falls back to `http://localhost:5000/api`.
2. Feature services reuse the shared Axios client instead of pinning their own localhost URLs.
3. `server/server.js` reads `CLIENT_ORIGIN` and falls back to `http://localhost:5173` for CORS.

## Request Lifecycle

```mermaid
sequenceDiagram
    actor User
    participant UI as React page
    participant Redux as Redux thunk/slice
    participant Axios as Axios client
    participant API as Express route
    participant Auth as protect middleware
    participant Controller as Controller
    participant DB as MongoDB/Mongoose

    User->>UI: Submit form or click action
    UI->>Redux: dispatch thunk or call service
    Redux->>Axios: send HTTP request
    Axios->>API: request with cookie/Bearer token
    API->>Auth: verify JWT when route is protected
    Auth->>Controller: attach req.user and continue
    Controller->>DB: read/write models
    DB-->>Controller: document data
    Controller-->>Axios: JSON response
    Axios-->>Redux: fulfilled / rejected
    Redux-->>UI: state update and rerender
```

## User Workflows

### Register and Login
1. User opens `/register` or `/login`.
2. The form dispatches `authSlice` thunks.
3. Route validators reject malformed payloads before the controller runs.
4. The backend issues a JWT cookie on success.
5. The client stores the returned user object in Redux state for the current session.

### Inventory Management
1. User opens `/inventory`.
2. `Inventory.jsx` loads inventory through `inventoryService.getInventory()`.
3. User adds, updates, or deletes items.
4. Route validators reject malformed payloads before the controller runs.
5. `inventoryController` delegates to `server/services/inventoryService.js` for ownership checks and persistence.
6. Inventory updates are whitelisted to `name`, `description`, `price`, and `quantity` before persistence.
7. The backend stores the result in the `Inventory` collection.

### Invoice Creation
1. User opens `/invoices`.
2. The page loads inventory and invoices.
3. Route validators validate the GSTIN, invoice items, and due date before service execution.
4. Buyer GSTIN is validated with `POST /api/invoices/gstin`.
5. The user selects inventory-backed items and a due date.
6. `POST /api/invoices` creates the invoice and reserves stock on linked inventory items.

### Invoice Review and Settlement
1. Buyer sees incoming invoices in the `incoming` tab.
2. Buyer accepts or rejects a `Created` invoice.
3. If accepted, reserved stock is released from the seller and added to the buyer inventory.
4. Buyer marks payment as paid.
5. Seller verifies payment, which finalizes the invoice as `Paid` with `paymentStatus = Verified`.
6. There is no generic invoice update flow; invoice changes go through the explicit status and delete endpoints.

## Function Call Chains

### Login
`Login.jsx` -> `dispatch(login())` -> `authSlice.login` -> `authService.login` -> `POST /api/auth/login` -> `authController.loginUser` -> `server/services/authService.js` -> `server/services/tokenService.js` -> JWT cookie + user payload -> Redux state update -> navigation to `/`.

### Create Invoice
`Invoices.jsx` -> `dispatch(createInvoice())` -> `invoiceSlice.createInvoice` -> `invoiceService.createInvoice` -> `POST /api/invoices` -> `invoiceController.createInvoice` -> `server/services/invoiceService.js` -> `server/services/stockService.js` -> buyer lookup, stock reservation, invoice create -> Redux update.

### Update Invoice Status
`Invoices.jsx` -> `dispatch(updateInvoiceStatus())` -> `invoiceSlice.updateInvoiceStatus` -> `invoiceService.updateInvoiceStatus` -> `PUT /api/invoices/:id/status` -> `invoiceController.updateInvoiceStatus` -> `server/services/invoiceService.js` -> `server/services/stockService.js` -> validate buyer/seller, mutate invoice and inventory -> return updated invoice.

### Inventory CRUD
`Inventory.jsx` -> `inventoryService.getInventory/addItem/updateItem/deleteItem` -> `GET|POST|PUT|DELETE /api/inventory` -> `inventoryController` -> `server/services/inventoryService.js` -> ownership checks, CRUD, response shape -> Redux/local state update.

### Inventory Update Boundary
`PUT /api/inventory/:id` only accepts `name`, `description`, `price`, and `quantity`; all other request fields are ignored before the database update.

## Background Jobs

There are no scheduled jobs, queues, or workers in the current codebase.

## Testing Workflow

1. Server tests run with Node's built-in test runner from the `server` package.
2. Service tests stub Mongoose model methods and shared helpers to verify orchestration logic without a database.
3. Validation tests execute express-validator chains against mock request objects.
4. `npm test` in the server package is the current regression entry point for backend behavior.

### Environment Variables

1. `PORT` controls the backend listen port.
2. `MONGO_URI` controls the MongoDB connection string.
3. `JWT_SECRET` signs auth tokens.
4. `CLIENT_ORIGIN` controls allowed CORS origins for the server.
5. `VITE_API_URL` controls the client API base URL.

## Data Flow

### Client State Flow
- Authentication and invoice state live in Redux.
- Toast messages are handled locally in `ToastContext`.
- Theme state is local to `DarkModeProvider`.
- API calls are performed with Axios-based service modules.

### Server Data Flow
- Controllers read and write Mongoose models directly.
- Invoice creation and status changes mutate inventory availability as part of the same request.
- The invoice service wraps create, accept/reject, payment, and delete workflows in MongoDB sessions when the connection supports transactions.
- Protected routes depend on JWT authentication via cookie or bearer token.

## Important Execution Paths

### Authentication Path
`BrowserRouter` -> `/login` or `/register` -> form submit -> Redux thunk -> Express auth route -> cookie issuance -> Redux state update -> `ProtectedRoute` allows access.

### Inventory Reservation Path
`POST /api/invoices` -> validate buyer -> create invoice items -> decrement available quantity and increment reserved quantity on seller inventory -> persist invoice.

### Transaction Boundary
`POST /api/invoices`, `PUT /api/invoices/:id/status`, and `DELETE /api/invoices/:id` -> invoice service opens a session when available -> stock and invoice mutations execute in one transaction -> commit on success or abort on error.

### Settlement Path
`PUT /api/invoices/:id/status` -> buyer accepts invoice -> seller reserved stock is released -> buyer inventory is created -> buyer marks paid -> seller verifies payment -> invoice becomes final.

### Invoice Mutation Boundary
`PUT /api/invoices/:id/status` and `DELETE /api/invoices/:id` are the only invoice mutation routes; general invoice field updates are intentionally not exposed.

## Sequence Diagrams

### Authentication
```mermaid
sequenceDiagram
    actor User
    participant Login as Login/Register UI
    participant AuthSlice as authSlice
    participant Server as /api/auth
    participant UserModel as User model

    User->>Login: Submit credentials
    Login->>AuthSlice: dispatch(login or register)
    AuthSlice->>Server: POST /login or /register
    Server->>UserModel: find or create user
    Server-->>Login: user payload + JWT cookie
    Login-->>User: redirect to dashboard
```

### Invoice Lifecycle
```mermaid
sequenceDiagram
    actor Seller
    actor Buyer
    participant InvoicesUI as Invoices page
    participant InvoiceAPI as /api/invoices
    participant InventoryDB as Inventory collection
    participant InvoiceDB as Invoice collection

    Seller->>InvoicesUI: Create invoice
    InvoicesUI->>InvoiceAPI: POST /api/invoices
    InvoiceAPI->>InventoryDB: reserve stock
    InvoiceAPI->>InvoiceDB: create invoice with status Created
    Buyer->>InvoicesUI: Accept or reject
    InvoicesUI->>InvoiceAPI: PUT /:id/status
    InvoiceAPI->>InventoryDB: release or move stock
    Buyer->>InvoicesUI: Mark paid
    Seller->>InvoicesUI: Verify payment
    InvoiceAPI->>InvoiceDB: finalize paymentStatus/status
```
