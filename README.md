# UmamiGo

UmamiGo contains the public React + Vite website and the Express/MongoDB backend.

## Run locally
1. See `backend/README.md`; create `backend/.env` from `.env.example`, configure MongoDB and a random JWT secret.
2. In `backend/`, run `npm ci` then `npm run dev`.
3. Create the first admin using the environment variables described in the backend README.
4. In `public-website/`, run `npm ci` then `npm run dev`.
5. Open the Vite URL (normally `http://localhost:5173`). Vite proxies `/api` to `http://localhost:5000`.

## Validation
- Backend: `cd backend && npm test`
- Frontend: `cd public-website && npm run lint && npm run build`

## Important
Never commit `.env`, credentials, uploaded files, `node_modules`, or build output. Admin accounts must complete authenticator-app TOTP setup/verification before an access token is issued.
