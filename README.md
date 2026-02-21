# SAGE GREY Backend Assessment

Minimum express + mongoose API for a simple wallet exposing account creation, funding, transfers, and withdrawals.

## Getting started

1. `npm install` (requires network access and npm registry connectivity).
2. Copy `.env.example` or configure environment variables:
   - `MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/sagegrey-wallet`).
   - `PORT` (default `4000`).
3. Run the API server: `npm start` (or `npm run dev`).

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/users` | Create a user, returns a faux bearer token and profile. |
| GET | `/api/accounts/me` | Return authenticated user profile and balance. |
| POST | `/api/accounts/fund` | Deposit into authenticated account, requires `amount`. |
| POST | `/api/accounts/withdraw` | Withdraw from account with balance guard, requires `amount`. |
| POST | `/api/accounts/transfer` | Transfer to another email, requires `targetEmail` and `amount`. |

All account routes require `Authorization: Bearer <token>` header where `<token>` is the value returned by `/api/users`.

## Testing

Tests rely on `jest`, `supertest`, and `mongodb-memory-server` so a clean install is required.

```
npm test
```

If the registry is unreachable you will need to provide a cached mirror or install dependencies manually before running the suite.

## Design documentation

See [DESIGN.md](./DESIGN.md) for rationale around the data model, auth, and API design.
