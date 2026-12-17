# Local setup checklist

## 1. Backend
- [ ] Install Node.js 22 and start MongoDB.
- [ ] Copy `backend/.env.example` to `backend/.env`.
- [ ] Set `MONGO_URI`.
- [ ] Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
- [ ] Generate the TOTP encryption key: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
- [ ] Paste both generated values into `backend/.env`. Never share or commit them.
- [ ] In `backend/`, run `npm ci`, then `npm test`, then `npm run dev`.
- [ ] Create the first admin using local `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` environment values, then run `node createAdmin.js`.
- [ ] Sign in at `/admin/login`; first login displays a TOTP secret. Add it to an authenticator app and enter the current six-digit code.

## 2. Public Website
- [ ] In `public-website/`, run `npm ci`.
- [ ] Run `npm run lint`, `npm run build`, then `npm run dev`.
- [ ] Open the Vite local URL shown in the terminal.

## 3. Manual acceptance checks
- [ ] Public Home opens without login.
- [ ] Customer can register/login and see only their own profile and uploads.
- [ ] Customer and guest cannot access Admin APIs or Admin dashboard.
- [ ] Admin password alone does not issue an access token; valid TOTP is required.
- [ ] Upload accepts PNG/JPG/WEBP/PDF up to 5 MB and rejects invalid file signatures.
- [ ] `GET /api/health` reports database connection state.

## Important team sign-off
The API ownership matrix is documented in `docs/API_CONTRACTS_AND_DATA_OWNERSHIP.md`. The mentor/team still needs to approve final domain fields, retention/download policy, and the admin recovery process. GitHub branch/push/PR work is intentionally not performed in this ZIP.
