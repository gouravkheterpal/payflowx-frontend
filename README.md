# PayFlowX Frontend

React + TypeScript + Vite frontend for the PayFlowX Spring Boot wallet backend.

## Requirements
- Node.js 20.19+ or 22.12+
- PayFlowX backend running on `http://localhost:8080`
- PostgreSQL and the backend's Docker dependencies running

## Run locally
```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

Vite proxies `/api/*` to `http://localhost:8080` (configured in `vite.config.ts`). No CORS change is needed for local Vite development.

## Implemented flows
- Register and sign in using `/api/v1/auth/register` and `/api/v1/auth/login`
- Session-scoped JWT storage; bearer token attached to API requests
- Refresh-token retry after a 401 response; clears local session if refresh fails
- Dashboard reads `/api/v1/wallets/me` and the user's paginated transactions
- Wallet view reads balance and supports the backend's authenticated credit/debit endpoints
- Transaction history uses `/api/v1/users/{userId}/transactions`
- Send money uses `/api/v1/payments/transfer` and generates an `Idempotency-Key` UUID per submission
- Sign out calls `/api/v1/auth/logout` and clears the local session

## Backend contract notes
- Auth response fields: `accessToken`, `refreshToken`, `tokenType`
- Register request: `fullName`, `email`, `password`
- Login request: `email`, `password`
- Wallet endpoints return `{ success, message, data }`
- Transactions return `{ success, message, data: { content, totalElements, totalPages, number, size } }`
- Transfer request: `receiverEmail`, `amount`, optional `description`; requires `Idempotency-Key`
- Credit/debit requests accept `{ amount }`

## Important
Credit/debit controls are included because the supplied backend exposes these authenticated endpoints. They directly mutate the development wallet; use them only with test accounts. This frontend is a development/demo client, not a production-ready regulated payments interface. Before public deployment, add server-side rate limiting, stronger account recovery and verification, audit/monitoring, HTTPS, secure token strategy (prefer HttpOnly secure cookies where architecture permits), CSRF protections appropriate to that strategy, and review payment authorization/idempotency behavior.
