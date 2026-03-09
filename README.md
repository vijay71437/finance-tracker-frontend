# FinTrack Frontend — React Application

## Tech Stack

| Library | Version | Purpose |
|---|---|---|
| React | 18 | UI framework |
| Vite | 5 | Build tool & dev server |
| React Router DOM | 6 | Client-side routing |
| Redux Toolkit | 2 | Global state management |
| React Redux | 9 | React bindings for Redux |
| Material UI | 5 | UI component library |
| React Toastify | 10 | Toast notifications |
| Axios | 1.6 | HTTP client |
| Recharts | 2 | Charts & graphs |
| DayJS | 1.11 | Date formatting |

---

## Project Structure

```
src/
├── components/
│   ├── common/
│   │   ├── EmptyState.jsx       # Empty list placeholder
│   │   ├── PageHeader.jsx       # Page title + breadcrumbs + action button
│   │   ├── ProtectedRoute.jsx   # Redirect to /login if not authenticated
│   │   └── StatCard.jsx         # Dashboard metric card with icon + trend
│   └── layout/
│       ├── AppLayout.jsx        # Shell: Sidebar + <Outlet />
│       └── Sidebar.jsx          # Collapsible nav + user info + logout
├── pages/
│   ├── LoginPage.jsx            # Email + password login form
│   ├── RegisterPage.jsx         # Registration form with currency/timezone
│   ├── DashboardPage.jsx        # Overview: stats, charts, recent activity
│   ├── AccountsPage.jsx         # CRUD for bank/wallet/credit accounts
│   ├── TransactionsPage.jsx     # Paginated table with filters + CRUD
│   └── BudgetsPage.jsx          # Budget cards with progress bars
├── store/
│   ├── index.js                 # configureStore — combines all slices
│   └── slices/
│       ├── authSlice.js         # login/register/logout + localStorage sync
│       ├── accountsSlice.js     # accounts CRUD state
│       ├── transactionsSlice.js # transactions CRUD + pagination + filters
│       └── budgetsSlice.js      # budgets CRUD state
├── services/
│   └── api.js                   # Axios instance + all API calls + interceptors
├── utils/
│   └── index.js                 # formatCurrency, formatDate, color helpers
├── theme/
│   └── index.js                 # MUI dark theme — colors, typography, components
├── App.jsx                      # BrowserRouter + Routes + ToastContainer
└── main.jsx                     # ReactDOM.render + Provider + ThemeProvider
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Your Spring Boot backend running on port 8080

### Install & Run

```bash
cd finance-tracker-frontend
npm install
npm run dev
```

App opens at: **http://localhost:3000**

The Vite dev server proxies `/api` requests to `http://localhost:8080` automatically.

### Build for Production

```bash
npm run build
# Output goes to dist/
```

---

## Redux State Architecture

### Store Shape

```javascript
{
  auth: {
    user: { uuid, email, fullName },
    accessToken: "eyJ...",
    refreshToken: "550e8...",
    loading: false,
    error: null,
  },
  accounts: {
    items: [ Account ],
    loading: false,
    error: null,
  },
  transactions: {
    items: [ Transaction ],
    pagination: { page, size, totalElements, totalPages },
    summary: { totalIncome, totalExpense, categoryBreakdown },
    loading: false,
    summaryLoading: false,
    filters: { startDate, endDate, type },
  },
  budgets: {
    items: [ Budget ],
    loading: false,
    error: null,
  }
}
```

### Key Thunks

| Thunk | Slice | What it does |
|---|---|---|
| `loginUser(data)` | auth | POST /auth/login, saves tokens to localStorage |
| `registerUser(data)` | auth | POST /auth/register |
| `logoutUser()` | auth | POST /auth/logout, clears localStorage |
| `fetchAccounts()` | accounts | GET /accounts |
| `createAccount(data)` | accounts | POST /accounts |
| `fetchTransactions(params)` | transactions | GET /transactions with filters |
| `fetchSummary(params)` | transactions | GET /transactions/summary |
| `createTransaction(data)` | transactions | POST /transactions |
| `deleteTransaction(uuid)` | transactions | DELETE /transactions/:uuid |
| `fetchBudgets()` | budgets | GET /budgets |
| `createBudget(data)` | budgets | POST /budgets |

---

## Routing Structure

```
/login                 → LoginPage (public)
/register              → RegisterPage (public)
/dashboard             → DashboardPage (protected)
/accounts              → AccountsPage (protected)
/transactions          → TransactionsPage (protected)
/budgets               → BudgetsPage (protected)
*                      → Redirect to /dashboard
```

`ProtectedRoute` wraps all authenticated pages. If `accessToken` is missing from Redux store, it redirects to `/login`.

---

## API Integration

### Axios Interceptors (`src/services/api.js`)

**Request interceptor** — attaches JWT to every request:
```
Authorization: Bearer <accessToken from localStorage>
```

**Response interceptor** — handles token refresh:
- On `401` response, tries to refresh token using `POST /auth/refresh`
- If refresh succeeds, retries the original request with new token
- If refresh fails, clears localStorage and redirects to `/login`
- For all other errors, shows a toast notification automatically

### API Modules

```javascript
authAPI.login(data)                    // POST /auth/login
authAPI.register(data)                 // POST /auth/register
accountsAPI.getAll()                   // GET /accounts
accountsAPI.create(data)               // POST /accounts
transactionsAPI.getAll(params)         // GET /transactions?startDate=&endDate=&page=&size=
transactionsAPI.getSummary(params)     // GET /transactions/summary
budgetsAPI.create(data)                // POST /budgets
```

---

## Notifications (React Toastify)

Toasts fire automatically from Redux slice extraReducers:

| Event | Toast type |
|---|---|
| Login success | ✅ Success — "Welcome back, Name!" |
| Register success | ✅ Success — "Account created!" |
| Logout | ℹ️ Info — "Logged out" |
| Account created | ✅ Success |
| Transaction added | ✅ Success |
| Transaction deleted | ✅ Success |
| Budget created | ✅ Success |
| Any API error | ❌ Error — server message |

Custom toast styling matches the dark theme (background `#0D1526`, dark theme).

---

## Environment Variables

Create `.env.local` in the root:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

By default, the Vite proxy handles `/api` → `http://localhost:8080`, so this is optional for local dev.

---

## Theme System

The MUI theme (`src/theme/index.js`) defines:

**Color Palette:**
- Background: `#070B14` (page), `#0D1526` (cards)
- Primary: `#00D4AA` (teal green)
- Secondary: `#7C6AF5` (purple)
- Error: `#FF5C6C`
- Warning: `#FFB547`

**Typography:**
- Body font: `DM Sans` (Google Fonts)
- Mono font: `DM Mono` (amounts, codes)

All components (Button, Card, TextField, Table, Drawer, Dialog) are customized in the theme for consistency.

---

## Common Patterns

### Adding a new page

1. Create `src/pages/YourPage.jsx`
2. Add route in `App.jsx` inside the protected `Route`
3. Add nav item in `Sidebar.jsx` `NAV_ITEMS` array
4. If new data needed: add slice in `store/slices/`, add API calls in `services/api.js`

### Dispatching an action

```javascript
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts, selectAccounts } from '../store/slices/accountsSlice';

const dispatch = useDispatch();
const accounts = useSelector(selectAccounts);

useEffect(() => {
  dispatch(fetchAccounts());
}, [dispatch]);
```

### Showing a toast manually

```javascript
import { toast } from 'react-toastify';
toast.success('Done!');
toast.error('Something went wrong');
toast.info('Just so you know...');
```
