# Finance Tracker — Frontend

A React application for managing personal finances. The interface brings account management, transaction tracking, budgets, and dashboard summaries into one responsive application.

**Backend:** [Finance Tracker API](https://github.com/vijay71437/finance-tracker-backend)

## Features

- **Authentication:** Login, registration, logout, and token refresh flow.
- **Dashboard:** Summary cards, charts, and recent transaction activity.
- **Accounts:** Create, view, update, and manage bank, wallet, and credit accounts.
- **Transactions:** Browse transactions with pagination, date filters, and CRUD operations.
- **Budgets:** Create and manage budgets with progress indicators.
- **Protected navigation:** Authenticated pages are guarded by a protected route.
- **Notifications:** Toast feedback for successful actions and API errors.

## Screens and Routes

| Route | Screen | Access |
| --- | --- | --- |
| `/login` | Login | Public |
| `/register` | Registration | Public |
| `/dashboard` | Financial overview | Protected |
| `/accounts` | Account management | Protected |
| `/transactions` | Transaction management | Protected |
| `/budgets` | Budget management | Protected |

## Tech Stack

| Library | Purpose |
| --- | --- |
| React 18 | UI |
| Vite 5 | Development server and build |
| React Router DOM 6 | Client-side routing |
| Redux Toolkit 2 / React Redux 9 | Application state |
| Material UI 5 | UI components and theme |
| Axios 1.6 | HTTP client |
| Recharts 2 | Dashboard charts |
| React Toastify 10 | Notifications |
| Day.js 1.11 | Date formatting |

## Application Architecture

The frontend separates pages, reusable components, global state, API communication, and theme configuration.

```text
src/
├── components/
│   ├── common/       # ProtectedRoute, StatCard, PageHeader, EmptyState
│   └── layout/       # AppLayout and Sidebar
├── pages/            # Login, Register, Dashboard, Accounts, Transactions, Budgets
├── store/
│   └── slices/       # Auth, accounts, transactions, budgets
├── services/         # Axios instance and API functions
├── utils/            # Formatting and shared helpers
├── theme/            # Material UI theme
├── App.jsx           # Router and application composition
└── main.jsx          # React entry point
```

### State management

Redux Toolkit organizes application state into feature slices:

- `auth` — current user and authentication state.
- `accounts` — account data and loading/error state.
- `transactions` — transaction data, pagination, filters, and summary.
- `budgets` — budget data and loading/error state.

### API communication and token refresh

The shared Axios client centralizes API communication:

1. The request interceptor attaches the access token to authenticated requests.
2. A `401` response triggers the refresh-token flow.
3. If refresh succeeds, the original request is retried with the renewed access token.
4. If refresh fails, the client clears the stored authentication state and redirects to login.
5. API errors are surfaced through toast notifications.

> The current README describes the token storage and refresh flow implemented by the application. Review the security implications of browser storage before using this approach for sensitive production deployments.

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- The [Spring Boot backend](https://github.com/vijay71437/finance-tracker-backend) running locally

### 1. Clone the repository

```bash
git clone https://github.com/vijay71437/finance-tracker-frontend.git
cd finance-tracker-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the API URL

The project documentation describes an optional local environment file:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

The Vite development proxy is also documented as forwarding `/api` requests to `http://localhost:8080`. Confirm the active proxy and Axios base URL configuration in `vite.config.js` and `src/services/api.js` if your local setup differs.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal. The project guide documents port `3000` as its development URL.

### 5. Create a production build

```bash
npm run build
```

The production bundle is generated in `dist/`.

## UI Theme

The application uses a custom Material UI dark theme. The documented palette includes a dark page and card background, teal primary accents, purple secondary accents, and customized component styles.

## Development Notes

### Adding a page

1. Add the page component under `src/pages/`.
2. Register its route in `App.jsx`.
3. Add navigation in `Sidebar.jsx` when the page belongs in the application navigation.
4. Add or extend a Redux slice and API function if the page needs new server data.

### Working with API state

Use Redux actions and selectors from the relevant feature slice to load and render application data. Keep API calls in the shared service layer rather than duplicating Axios configuration across components.

## Related Repository

- [Finance Tracker Backend — Spring Boot REST API](https://github.com/vijay71437/finance-tracker-backend)

---

Built with React to provide the user interface for the Finance Tracker application.
