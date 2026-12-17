# UmamiGo Backend

## Requirements
- Node.js 22 (recommended; used by CI)
- MongoDB running locally or a MongoDB connection string

## Setup
1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI`, a random `JWT_SECRET` of at least 32 characters, and `TOTP_ENCRYPTION_KEY` (a base64-encoded 32-byte random key; generate it with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`). Keep both secrets private. Changing the TOTP encryption key later requires a planned re-enrollment of admin authenticators.
3. Install dependencies with `npm ci`.
4. Start the API with `npm run dev`.

The API listens on `http://localhost:5000` by default. Health: `GET /api/health`.

## Create the first admin
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters) in your local environment, then run `node createAdmin.js`. Do not commit credentials. At the first admin login, the Admin Panel displays a TOTP secret and `otpauth://` URI. Add the secret to an authenticator app, enter its current six-digit code, and the backend enables 2FA. Subsequent admin logins require a new authenticator code.

## Main API
- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/2fa/setup` and `POST /api/auth/2fa/verify`
- `GET/PATCH /api/customer/profile`
- `POST/GET/DELETE /api/uploads`
- `GET /api/admin/overview`, `/users`, `/uploads`
- `PATCH /api/admin/uploads/:id/status`

Legacy `/api/users/register`, `/api/users/login`, and `/api/users/profile` paths remain available for compatibility.

## Upload policy
PNG, JPG/JPEG, WEBP and PDF only; 5 MB maximum. The API checks file signatures, stores files under `backend/uploads` using random filenames, and does not expose that directory as public static content. Upload metadata belongs to the authenticated user. Admins can review metadata and change review status.

## Tests
Run `npm test`. Tests cover TOTP RFC vectors and upload signature validation. Route/database integration tests require a running MongoDB and should be added when the team agrees on its test database strategy.

## Security notes
- Admin access tokens are issued only after TOTP verification. Pending 2FA tokens are accepted only by the setup and verification endpoints.
- Public registration always creates a customer; admin role assignment is restricted to the local admin creation script.
- Never commit `.env`, upload files, or real credentials.
- TOTP setup secrets are encrypted at rest with AES-256-GCM and displayed during first-time setup. Store them in an authenticator app and keep the admin account recovery process with the project mentor. The included in-memory rate limiter is suitable only as a single-process starter; use a shared store such as Redis before running multiple API instances.
