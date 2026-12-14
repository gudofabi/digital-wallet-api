# PocketBank API

An Express and TypeScript API for account registration, authentication, personal profiles, and administrator user management. Data is stored in MySQL/MariaDB through Prisma and the MariaDB driver adapter. All endpoints use the `/api/v1` prefix.

## Available features

- Register customer accounts with unique email addresses and bcrypt password hashing (cost 12).
- Log in with an active account and receive an HS256 JWT valid for 15 minutes.
- View your profile and update your display name.
- Allow administrators to list users with pagination, view individual accounts, and activate or deactivate customers.
- Check application health and database readiness.
- Validate request input with Zod and return JSON error responses.

The current implementation covers identity and user management. Wallet balances, deposits, withdrawals, transfers, transaction history, password changes, refresh tokens, and logout endpoints are not implemented.

## Setup

Requirements: Node.js 20.19+ within version 20, 22.12+ within version 22, or 24+ (as required by the installed Prisma package), npm, and a running MySQL/MariaDB server. Use a separate local database for the manual tests below.

1. Install dependencies and copy the environment template:

   ```sh
   npm install
   cp .env.example .env
   ```

2. Edit `.env` with your database credentials. Set `JWT_SECRET` to a random secret with at least 32 characters. You can generate a value with:

   ```sh
   node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))'
   ```

3. Create the configured database using your database client, for example:

   ```sql
   CREATE DATABASE pocketbank;
   ```

4. Generate the Prisma client, apply the committed migrations, and start development mode:

   ```sh
   npx prisma generate --config prisma7.config.ts
   npx prisma migrate deploy --config prisma7.config.ts
   npm run dev
   ```

The commands explicitly select this project's `prisma7.config.ts` configuration. The API listens on port 3000 unless `PORT` is set.

### Environment variables

| Variable | Purpose | Default or requirement |
| --- | --- | --- |
| `APP_NAME` | Name displayed in the startup log | `PocketBank` |
| `NODE_ENV` | Environment label loaded into configuration | `development` |
| `PORT` | HTTP listening port | `3000` |
| `DB_HOST` | Runtime database host | `127.0.0.1` |
| `DB_PORT` | Runtime database port | `3306` |
| `DB_DATABASE` | Runtime database name | `pocketbank` |
| `DB_USERNAME` | Runtime database username | `root` |
| `DB_PASSWORD` | Runtime database password | Empty string |
| `DATABASE_URL` | Connection URL used by the Prisma CLI | Required for migrations |
| `JWT_SECRET` | Key used to sign and verify access tokens | Required; at least 32 characters |

Keep `DATABASE_URL` and the runtime `DB_*` values pointed at the same database. URL-encode special characters in credentials inside `DATABASE_URL`. The application fails during startup if `JWT_SECRET` is missing or too short.

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API with automatic restart on source changes |
| `npm run typecheck` | Check TypeScript without emitting build files |
| `npm run build` | Generate the Prisma client and compile into `dist/` |
| `npm start` | Run the compiled server after a successful build |
| `npm test` | Placeholder that currently exits with an error; no automated test suite is configured |

## How it works

Requests pass through Express JSON parsing and the versioned router. Controllers validate input, services apply account rules, and the user repository reads or writes data using the shared Prisma client. Errors are forwarded to the final error middleware.

Registration trims names and emails, lowercases emails, checks for an existing email, hashes the password, and creates an `ACTIVE` account with the `CUSTOMER` role. Public registration does not provide an administrator role option. Login checks the password and current account status before issuing a token with the user's identifier in its `sub` claim.

Authenticated requests send `Authorization: Bearer <accessToken>`. Authentication verifies the token and reloads the user's current role and status from the database into `res.locals.user`. Deactivation therefore blocks subsequent requests even when the token has not expired. Reactivating the account allows an otherwise valid, unexpired token to work again. Authorization middleware checks the database role before administrative handlers run.

Profile and administrator responses select only `id`, `name`, `email`, `role`, `status`, `createdAt`, and `updatedAt`; password hashes are excluded. Registration and login return a smaller user object containing `id`, `name`, `email`, and `role`.

### Source layout

| Path | Responsibility |
| --- | --- |
| `src/server.ts`, `src/app.ts` | Start the server and configure Express |
| `src/config/env.ts` | Load environment variables and validate the JWT secret |
| `src/database/prisma.ts` | Configure the shared Prisma client and database adapter |
| `src/routes/index.ts` | Mount feature routes and health/readiness handlers |
| `src/modules/auth/` | Registration, login, and credential validation |
| `src/modules/users/` | Profile operations and administrator account management |
| `src/shared/middleware/` | Authentication, role authorization, and error responses |
| `prisma/` | Database schema and committed migrations |

## Endpoint reference

Paths below are relative to `/api/v1`. JSON request bodies require `Content-Type: application/json`.

| Method | Path | Access | Input | Success |
| --- | --- | --- | --- | --- |
| GET | `/health` | Public | None | 200, `{"status":"ok"}` |
| GET | `/ready` | Public | None | 200 with database connectivity status; 503 on failure |
| POST | `/auth/register` | Public | `name`, `email`, `password` | 201, message and user in `data` |
| POST | `/auth/login` | Public | `email`, `password` | 200, message and token result in `data` |
| GET | `/protected` | Active account | Bearer token | 200, message and `user` with id, role, status |
| GET | `/users/me` | Active account | Bearer token | 200, profile in `data` |
| PATCH | `/users/me` | Active account | `name` only | 200, message and updated profile in `data` |
| GET | `/users?page=1&limit=10` | ADMIN | Optional pagination query | 200, user array in `data` and pagination `meta` |
| GET | `/users/:id` | ADMIN | User UUID | 200, account in `data` |
| PATCH | `/users/:id/status` | ADMIN | Customer UUID and `status` | 200, message and updated account in `data` |

### Validation and account rules

- Names are trimmed and must contain 2–100 characters.
- Emails must be valid, are trimmed, and are converted to lowercase.
- Passwords must contain at least 8 characters and at most 72 UTF-8 bytes; multibyte characters count toward the byte limit.
- Profile updates accept only `name`; status updates accept only `status`. Extra fields are rejected for these two bodies.
- Status must be exactly `ACTIVE` or `INACTIVE`. Only customer accounts can have their status changed through the API; attempting to change an administrator returns 403.
- User path identifiers must be UUIDs. `/users/me` uses the authenticated identity rather than a client-supplied identifier.
- Pagination defaults to page 1 and limit 10. Both must be positive integers, and limit cannot exceed 100. Users are ordered by creation time descending, then id descending.
- Listing includes both roles and statuses. Pagination metadata contains `page`, `limit`, `total`, and `totalPages`. An empty result has `totalPages: 0` when there are no users; an out-of-range page returns an empty `data` array.

### Error responses

Handled errors use `{"message":"..."}`. Validation errors also contain an `errors` array with Zod issue details.

| Status | Examples |
| --- | --- |
| 401 | Missing, invalid, or expired token; inactive account; incorrect login credentials |
| 403 | Non-admin accessing admin routes, or an admin attempting to modify an admin account's status |
| 404 | Valid user UUID with no matching account |
| 409 | Duplicate email or a customer status update that no longer matches its target |
| 422 | Invalid body, UUID, status, or pagination |
| 500 | Unexpected failure, logged on the server |
| 503 | Readiness probe cannot query the database |

## Manual API testing

Start the server first. Commands below use a POSIX shell and `curl`; `-i` includes the HTTP status. Use new email addresses when repeating registration tests.

### 1. Check health and database connectivity

```sh
BASE_URL=http://localhost:3000/api/v1
curl -i "$BASE_URL/health"
curl -i "$BASE_URL/ready"
```

Expect 200 from both. Readiness should report `"database":"connected"`.

### 2. Register and log in a customer

```sh
curl -i -X POST "$BASE_URL/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Customer","email":"customer@example.com","password":"TestPassword123!"}'

curl -i -X POST "$BASE_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"customer@example.com","password":"TestPassword123!"}'
```

Registration should return 201 and role `CUSTOMER`. Login should return 200 with `data.accessToken`, `data.tokenType: "Bearer"`, and `data.expiresIn: 900`. Copy the access token and the customer's user id from the responses:

```sh
CUSTOMER_TOKEN='paste-customer-access-token'
CUSTOMER_ID='paste-customer-uuid'
```

### 3. View and update your profile

```sh
curl -i "$BASE_URL/protected" -H "Authorization: Bearer $CUSTOMER_TOKEN"
curl -i "$BASE_URL/users/me" -H "Authorization: Bearer $CUSTOMER_TOKEN"

curl -i -X PATCH "$BASE_URL/users/me" \
  -H "Authorization: Bearer $CUSTOMER_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Updated Customer"}'
```

Expect 200. Fetch `/users/me` again to confirm the name persisted. Confirm no response contains `passwordHash`.

### 4. Prepare a local administrator

There is no administrator seed or role-management API. In your local test database, register a separate account:

```sh
curl -i -X POST "$BASE_URL/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Admin","email":"admin@example.com","password":"AdminPassword123!"}'
```

Using your database client connected to that test database, promote only that account:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

Log in and copy the returned access token:

```sh
curl -i -X POST "$BASE_URL/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"AdminPassword123!"}'

ADMIN_TOKEN='paste-admin-access-token'
```

### 5. Test administrator operations and account status

```sh
curl -i "$BASE_URL/users?page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -i "$BASE_URL/users/$CUSTOMER_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -i -X PATCH "$BASE_URL/users/$CUSTOMER_ID/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"status":"INACTIVE"}'

curl -i "$BASE_URL/users/me" -H "Authorization: Bearer $CUSTOMER_TOKEN"

curl -i -X PATCH "$BASE_URL/users/$CUSTOMER_ID/status" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"status":"ACTIVE"}'
```

Expect 200 for admin operations and 401 for the customer's request while inactive. Login with the inactive customer's credentials should also return 401. After reactivation, repeat `/users/me`; expect 200 if the original token has not expired, or log in again to get a new token.

### 6. Verify rejection cases

| Test | Expected result |
| --- | --- |
| Register the same customer email again | 409 |
| Log in with a wrong password | 401 |
| Call `/users/me` without an Authorization header | 401 |
| Use an invalid token or wait until a token expires | 401 |
| Call `GET /users` with the customer token | 403 |
| Patch your profile with `{"name":"Updated Customer","role":"ADMIN"}` | 422 |
| Patch your profile with `{"name":"A"}` | 422 |
| As admin, list users with `?page=0` or `?limit=101` | 422 |
| As admin, fetch `/users/not-a-uuid` | 422 |
| As admin, fetch a valid UUID confirmed absent from the database | 404 |
| As admin, set a customer's status to `"DISABLED"` | 422 |
| As admin, change the admin account's own status | 403 |

Run static verification after code changes:

```sh
npm run typecheck
npm run build
```

These commands check types and compilation. The HTTP and database scenarios above must be tested against a running application; there is currently no automated integration test runner.
