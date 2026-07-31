# InvoChain - Digital Invoice Management System

A comprehensive MERN stack application for managing invoices, inventory, and business transactions with real-time updates and payment tracking.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure JWT-based authentication with HTTP-only cookies and session rehydration on app startup
- **Business Profile Management**: Store business details including GSTIN, address, and contact information
- **Inventory Management**: Full CRUD operations for inventory items with stock tracking
- **Invoice Generation**: Create invoices with automatic GSTIN lookup and inventory integration
- **Real-Time Notifications**: Dashboard alerts for new incoming invoices

### Advanced Features
- **Inventory Reservation System**: Stock automatically reserved on invoice creation
- **Invoice Lifecycle Management**:
  - **Created**: Invoice generated, stock reserved
  - **Accepted**: Buyer confirms, stock permanently deducted from seller, added to buyer
  - **Rejected**: Buyer declines, stock restored to seller
  - **Paid**: Buyer marks payment complete
  - **Verified**: Seller confirms payment receipt
- **Payment Tracking**: Complete payment workflow with verification
- **Comprehensive Dashboard**: 
  - Sent/Received invoice counts
  - Total revenue collected (verified payments)
  - Total amount paid (buyer perspective)
  - Amount payable (pending payments)
  - Pending actions requiring attention

### Architecture
- **Client**: React app with Redux Toolkit state, shared Axios API client, and toast/theme contexts
- **Server**: Express app organized into controllers, services, middleware, validators, models, and routes
- **Data Flow**: Controllers are thin, business logic lives in services, and route validation is handled before controller execution

## 🛠️ Tech Stack

### Frontend
- **React** with Vite
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API requests

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **cookie-parser** for cookie-based auth
- **express-validator** for input validation

### Testing
- **Node test runner** for backend service and validator tests

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in server directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

4. Start the server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

4. Create `.env` file in client directory if you want to override the default API base URL:
```env
VITE_API_URL=http://localhost:5000/api
```

## 📊 Usage

### Getting Started

1. **Register**: Create an account with business details (Business Name, GSTIN, etc.)
2. **Login**: Access your dashboard
3. **Add Inventory**: Create inventory items with name, description, price, and quantity
4. **Create Invoice**: 
   - Enter buyer's GSTIN
   - System auto-fills buyer details if registered
   - Select items from inventory
   - Set due date and submit
5. **Manage Invoices**:
   - **As Seller**: Track sent invoices, verify payments
   - **As Buyer**: Accept/reject invoices, mark as paid

### Session Behavior

The client restores the current user on startup by calling `GET /api/auth/me`. If the JWT cookie is present and valid, protected routes stay available after a refresh.

### Invoice Workflow

```
Seller Creates Invoice
  ↓
Stock Reserved (qty → reserved)
  ↓
Buyer Receives (notification)
  ↓
Buyer Accepts/Rejects
  ├─→ Accept: Stock deducted from seller, added to buyer
  └─→ Reject: Stock restored to seller
  ↓
Buyer Marks as Paid
  ↓
Seller Verifies Payment
  ↓
Complete (Status: Paid, Payment: Verified)
```

### Dashboard Summary

The dashboard now loads aggregate totals from `GET /api/invoices/summary` instead of reducing every invoice record in the browser.

## 📁 Project Structure

```
InvoChain/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── context/          # Context providers (Toast)
│   │   ├── features/         # Redux slices & services
│   │   │   ├── auth/
│   │   │   └── invoices/
│   │   ├── pages/            # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Inventory.jsx
│   │   │   ├── Invoices.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/         # API services
│   │   └── store.js          # Redux store
│   └── package.json
│
└── server/                    # Backend Node.js application
    ├── config/               # Configuration files
    ├── controllers/          # Route controllers
    ├── middleware/           # Custom middleware
    ├── models/               # Mongoose models
    ├── services/             # Business logic and orchestration
    ├── validators/           # Request validation rules
    ├── tests/                # Node test runner suites
    ├── routes/               # API routes
    ├── server.js             # Entry point
    └── package.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get the current authenticated user

### Inventory
- `GET /api/inventory` - Get user's inventory
- `POST /api/inventory` - Add inventory item
- `PUT /api/inventory/:id` - Update inventory item
- `DELETE /api/inventory/:id` - Delete inventory item

### Invoices
- `GET /api/invoices` - Get all user's invoices (sent & received)
- `GET /api/invoices/summary` - Get dashboard totals and counts
- `POST /api/invoices` - Create new invoice
- `GET /api/invoices/:id` - Get single invoice
- `PUT /api/invoices/:id/status` - Update invoice status (accept/reject/pay/verify)
- `DELETE /api/invoices/:id` - Delete invoice
- `POST /api/invoices/gstin` - Get buyer details by GSTIN

> Note: There is no generic `PUT /api/invoices/:id` update route. Invoice mutations are limited to explicit status changes and deletion.

## 🎨 Design Decisions

- **Light Mode Only**: Optimized for business use with clean, professional light theme
- **Cookie-Based Auth**: Secure HTTP-only cookies for better security
- **Session Rehydration**: App startup restores auth state from the server
- **Indian Rupee (₹)**: Currency standardized for Indian market
- **Real-time Updates**: Redux state management for instant UI updates
- **Inventory Reservation**: Prevents overselling by reserving stock on invoice creation

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT authentication with HTTP-only cookies
- Protected routes with authentication middleware
- Input validation with express-validator
- CORS configuration
- Environment variable protection
- Backend service/validator test coverage

## Development Notes

- The shared client API helper lives in `client/src/services/api.js` and uses `VITE_API_URL` with a development fallback of `http://localhost:5000/api`.
- The server CORS allowlist is controlled by `CLIENT_ORIGIN` with a development fallback of `http://localhost:5173`.
- Backend tests run with `npm test` inside the `server` directory.


## 🚀 Future Scope

For future phases of development, the following features are planned to make the product enterprise-ready:

### 1. PDF Invoice Generation
- **Goal**: Enable users to download professional PDF invoices.
- **Tech**: `puppeteer` or `react-to-pdf`.
- **Details**: Custom branding, GST compliance layout, and direct download support.

### 2. Email Notifications
- **Goal**: Engage users outside the dashboard.
- **Tech**: Sending emails via `SendGrid` or `Nodemailer`.
- **Triggers**: 
  - New invoice received.
  - Payment verified.
  - Inventory low stock alerts.

### 3. Payment Gateway Integration
- **Goal**: Automate payments and reconciliation.
- **Tech**: `Razorpay` or `Stripe` integration.
- **Flow**: Direct "Pay Now" button on invoice -> Auto-update status to "Paid".

### 4. Advanced Tax Engine (GST)
- **Goal**: Full tax compliance for Indian B2B market.
- **Details**: Automated CGST/SGST/IGST calculation based on buyer/seller state.

### 5. Analytics & Reports
- **Goal**: Provide actionable business insights.
- **Visuals**: Charts for monthly revenue, top-selling items, and outstanding payments.

### 6. Audit Logs
- **Goal**: Enhanced security and accountability.
- **Details**: Track every modification to invoices and inventory with user ID and timestamps.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.



## 👨‍💻 Author

**Anuj Singh**

## 🙏 Acknowledgments

- Built with MERN stack
- Styled with Tailwind CSS
- State management by Redux Toolkit
