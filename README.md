# FinTrack — Expense Tracker Application

A full-stack Expense Tracker web application built with **React (Vite + TypeScript + Tailwind CSS)**, **Node.js (Express)**, and **PostgreSQL**. Designed with a layered backend architecture, strict separation of concerns, parameterized SQL queries, centralized error handling, and a clean, responsive frosted-glass UI.

## Features

- **Add Expenses:** Create expenses with Title, Amount (`Rs.` / LKR with quick-amount chips), and Category (`Food`, `Transport`, `Utilities`, `Shopping`, `Housing`, `Healthcare`, `Education`, `Entertainment`, `Subscriptions`, `Other`) with inline validation.
- **Interactive Summary:** Displays total expenses, transaction count, average spend, and an interactive category spending breakdown bar (hover for exact amounts, click to filter).
- **Search & Filter:** Filter recorded expenses by **Month**, **Category**, or live **Search** query, ordered newest-first (`created_at DESC`).
- **Delete with Confirmation:** Two-step inline delete confirmation with immediate UI state update and PostgreSQL persistence.

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/db.js                  # PostgreSQL pool & automatic table/index initialization
│   │   ├── controllers/expenseController.js  # Request validation & standardized JSON responses
│   │   ├── middleware/errorHandler.js    # Centralized error & 404 handlers
│   │   ├── routes/expenseRoutes.js       # RESTful Express routes
│   │   ├── services/expenseService.js    # Business logic & parameterized SQL queries
│   │   └── app.js                        # Express app configuration
│   ├── tests/expenseApi.test.js          # Controller & error-handling unit tests
│   ├── .env.example                      # Environment variable template
│   ├── eslint.config.js                  # ESLint configuration
│   ├── package.json
│   ├── schema.sql                        # PostgreSQL table & index definition
│   ├── seed.sql                          # Optional sample LKR expenses
│   └── server.js                         # Server bootstrap & graceful shutdown
├── frontend/
│   ├── public/
│   │   └── fintrack-logo.svg             # FinTrack SVG favicon & logo
│   ├── src/
│   │   ├── components/
│   │   │   ├── __tests__/ExpenseTracker.test.tsx  # Component unit tests
│   │   │   ├── CategoryIcon.tsx          # Category-specific Lucide icons
│   │   │   ├── ExpenseForm.tsx           # Validated expense creation form
│   │   │   ├── ExpenseList.tsx           # Filterable & searchable expense list
│   │   │   ├── ExpenseSummary.tsx        # Total spending & interactive breakdown bar
│   │   │   └── FinTrackLogo.tsx          # FinTrack brand logo component
│   │   ├── services/api.ts               # Centralized Fetch API client & error parsing
│   │   ├── types/expense.ts              # TypeScript interfaces & category definitions
│   │   ├── utils/format.ts               # LKR currency, relative date, & category helpers
│   │   ├── App.tsx                       # Main layout, state management, & toasts
│   │   ├── index.css                     # Tailwind CSS entry
│   │   └── main.tsx
│   ├── .env.example
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts                    # Vite config with /api dev proxy
│   └── vitest.config.ts                  # Vitest test configuration
└── README.md
```

## Prerequisites

- **Node.js** `>= 18.0.0`
- **PostgreSQL** (local instance, or a hosted database such as Supabase or Neon)

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database (for example, `expense_tracker`):

```bash
createdb -U postgres expense_tracker
```

The backend automatically runs `CREATE TABLE IF NOT EXISTS expenses (...)` and creates the `idx_expenses_created_at` index on startup, or you can apply `backend/schema.sql` manually:

```bash
psql -U postgres -d expense_tracker -f backend/schema.sql
```

*(Optional)* Load sample expenses for quick testing:

```bash
psql -U postgres -d expense_tracker -f backend/seed.sql
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL DATABASE_URL and desired PORT (default: 5001)

npm install
npm run dev
```

The API will start on `http://localhost:5001`.

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite development server will start on `http://localhost:5173` and proxy `/api/*` requests to `http://localhost:5001`.

## API Endpoints

All endpoints return a standardized JSON envelope: `{ success, data, message }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/expenses` | List all expenses ordered by `created_at DESC` |
| `POST` | `/api/expenses` | Create a new expense (`title`, `amount`, `category`) |
| `DELETE` | `/api/expenses/:id` | Delete an expense by ID |

## Verification & Testing

- **Backend tests & lint:**
  ```bash
  cd backend && npm test && npm run lint
  ```
- **Frontend tests, lint, & production build:**
  ```bash
  cd frontend && npm test && npm run lint && npm run build
  ```
