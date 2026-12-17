# UmamiGo API Contracts & Data Ownership

This document is the implementation contract for the starter project. Confirm final business fields and ownership with the mentor before production integration.

## Single owner per data type

| Data domain | Single owner | Storage | Consumers |
|---|---|---|---|
| Health/runtime status | `server.js` | Runtime + Mongoose state | Public monitoring and CI |
| Identity, password hash, role, TOTP secret | `authController` | `User` | Auth endpoints only |
| Customer profile | `customerController` | `User`, scoped by `req.user.id` | Customer Panel |
| Uploaded file metadata and storage | `uploadController` + `uploadService` | `UploadRecord` + `backend/uploads/` | Owner and verified Admin |
| Admin overview and moderation | `adminController` | Aggregated reads from `User` and `UploadRecord` | Verified Admin Panel |

## Authentication boundaries

- Access JWT claims: `{ id, role, tokenType: "access", twoFactorVerified }`.
- Admin password login returns a short-lived `tokenType: "2fa_pending"` token, not an access token.
- Pending tokens are accepted only by `/api/auth/2fa/setup` and `/api/auth/2fa/verify`.
- Admin access JWTs are issued only after RFC 6238 TOTP verification. TOTP secrets are encrypted at rest with AES-256-GCM using `TOTP_ENCRYPTION_KEY`. Pending admin challenges are short-lived and one-time.
- Customer access JWTs do not have admin privileges.
- Public registration always creates a customer. Admin creation is a local operator action.

## API endpoints

### Health
`GET /api/health` is public. Response includes `success`, `message`, `database: { connected, state }`, and `timestamp`.

### Auth
- `POST /api/auth/register` — `{ name, email, password }`, minimum password length 8. Always creates a customer.
- `POST /api/auth/login` — customer receives an access JWT; admin receives `requiresTwoFactor: true`, `tempToken`, and `twoFactorSetupRequired`.
- `GET /api/auth/me` — requires an access JWT.
- `POST /api/auth/2fa/setup` — requires a pending admin token; returns a Base32 secret and `otpauthUrl` for first-time authenticator setup.
- `POST /api/auth/2fa/verify` — `{ code: "123456" }`, requires pending admin token; returns verified admin access JWT.

### Customer (`/api/customer`, access JWT + customer role)
- `GET /api/customer/profile` — returns profile and the customer's own upload metadata.
- `PATCH /api/customer/profile` — `{ name }`; only updates the authenticated user's name.

### Uploads (`/api/uploads`, access JWT)
- `POST /api/uploads` — multipart field `file`, optional `purpose` (`pack-analysis`, `private-label`, `general`); PNG/JPG/JPEG/WEBP/PDF; max 5 MB; signature checked.
- `GET /api/uploads/mine` — current user's upload metadata.
- `DELETE /api/uploads/:id` — owner or verified admin.

### Admin (`/api/admin`, access JWT + admin role + verified 2FA)
- `GET /api/admin/overview`
- `GET /api/admin/users`
- `GET /api/admin/uploads`
- `PATCH /api/admin/uploads/:id/status` — `{ status: "stored" | "reviewed" }`
- `DELETE /api/admin/users/:id` — customer accounts only; cannot delete own account or another admin.

## Final mentor decisions still required
Confirm production upload retention/download policy, admin account recovery, exact business-specific API fields, and final ownership approval with the mentor. This starter contract is not a substitute for that team sign-off.
