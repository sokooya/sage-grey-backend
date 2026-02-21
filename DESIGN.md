# Wallet API Design

## Architecture
- **Express-driven HTTP layer** exposes `/api` routers, keeps routing, validation, and error handling separated from business logic.
- **Mongoose models** interact with MongoDB through a central `connectDB` helper so the server can re-use the same connection in production and in-memory instances during tests.
- **Controllers** contain the deposit/withdraw/transfer logic while middleware handles authentication and formatting.

## Data Model
- `User` documents track `name`, `email` (lowercased and unique), and `balance` (non-negative number).
- No separate ledger is stored yet; operations are reflected through atomic updates to the `balance` field. Additional change history could be layered on top later if needed.

## API Endpoints
| Route | Auth | Payload | Behavior |
| --- | --- | --- | --- |
| `POST /api/users` | no | `{ name, email }` | Creates user, returns profile and faux token (`user._id`) for future auth. |
| `GET /api/accounts/me` | bearer token | none | Returns the authenticated user’s profile and current balance. |
| `POST /api/accounts/fund` | bearer token | `{ amount }` | Increments balance, rejects non-positive amounts. |
| `POST /api/accounts/withdraw` | bearer token | `{ amount }` | Decrements balance if funds exist, otherwise rejects. |
| `POST /api/accounts/transfer` | bearer token | `{ amount, targetEmail }` | Atomically debits sender and credits recipient. Transfers to self or nonexistent emails are rejected.

## Auth & Security
- A **faux token** is simply the user’s MongoDB `_id`. The `Authorization: Bearer <token>` header is validated via middleware that ensures the token is a valid ObjectId and corresponds to an existing user, then attaches the user document to `req.user`.
- While not production-grade, this satisfies the requirement for token-based authentication without a full credential system.

## Testing Strategy
- **Integration-style tests** use `supertest` against the Express app so middleware and routing are exercised end-to-end.
- `mongodb-memory-server` provides an ephemeral MongoDB instance per test suite run, and `tests/setup.js` handles lifecycle and collection cleanup.
- Critical flows covered include user creation/funding, insufficient withdrawal handling, and atomic transfers between users.

Additional future steps could include schema-level hooks for transactions, event logging, and a richer auth stack (sessions or JWTs).
