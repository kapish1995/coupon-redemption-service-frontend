# StyleKart Coupon Redemption Service — Frontend

React 18 + Vite single-page application built against the uploaded backend implementation and SRS 0.3.0 / TSD 0.1.0.

## Included SRS routes

| SRS | Route | Role |
|---|---|---|
| F1 | `/login` | Public |
| F2 | `/admin/home` | Admin |
| F3 | `/admin/coupons` | Admin |
| F4 | `/admin/coupons/new` | Admin |
| F5 | `/admin/coupons/:couponId` | Admin |
| F6 | `/admin/users` | Admin |
| F7 | `/admin/users/new` | Admin |
| F8 | `/admin/users/:userId` | Admin |
| F9 | `/admin/redemptions` | Admin |
| F10 | `/admin/redemptions/:redemptionId` | Admin |
| F11 | `/customer/redeem` | Customer |
| F12 | `/customer/redemptions` | Customer |
| Additional detail route | `/customer/redemptions/:redemptionId` | Customer |

## Setup

Requirements: Node.js 24.18+ (matching the backend project's engine requirement).

```bash
npm install
copy .env.example .env
npm run dev
```

Windows PowerShell can also use:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`  
Backend API default: `http://localhost:5000/api`

Set `VITE_API_BASE_URL` in `.env` only if your backend API is hosted elsewhere. It must include the `/api` prefix.

## Backend configuration that must match

Backend `.env`:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
```

- The browser origin must exactly match backend `FRONTEND_URL` (scheme, hostname and port).
- For local HTTP development use `COOKIE_SECURE=false`. For HTTPS deployment use `COOKIE_SECURE=true`.
- Backend CORS must allow credentials. The uploaded backend already sets `credentials: true`.
- The frontend sends credentialed requests (`withCredentials: true`) so the HttpOnly refresh cookie can be set, rotated and cleared.
- Do not expose or copy backend secrets into the frontend `.env`. Only `VITE_*` values are bundled into browser code.
- The frontend does not read, store or transmit the refresh token in JavaScript. It keeps the short-lived access token in memory only and refreshes it through the HttpOnly cookie.
- Logout calls the backend endpoint; protected routes are also checked by the backend. Frontend route guards are only a navigation aid.

## Exact API paths used

Authentication:
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`

Admin:
- `POST /admin/users`
- `GET /admin/users`
- `GET /admin/users/:userId`
- `PATCH /admin/users/:userId`
- `POST /admin/coupons`
- `GET /admin/coupons`
- `GET /admin/coupons/:couponId`
- `PATCH /admin/coupons/:couponId`
- `POST /admin/coupons/:couponId/pause`
- `POST /admin/coupons/:couponId/resume`
- `DELETE /admin/coupons/:couponId`
- `GET /admin/redemptions`
- `GET /admin/redemptions/:redemptionId`
- `POST /admin/redemptions/:redemptionId/reverse`

Customer:
- `POST /redemptions`
- `GET /redemptions/me`
- `GET /redemptions/:redemptionId`

The frontend uses the backend's `{ success: true, data: ... }` response envelope, `page` + `pageSize` pagination and `success:false / error.message / error.details` error envelope.

## Important implementation alignment

- Coupon create sends Fixed discount values as INR strings (up to 2 decimals), as required by the backend validation/service. The backend converts Fixed values to paise.
- Coupon detail update sends only the backend-permitted fields: `description`, `validUntil`, `totalUsageLimit`, `perCustomerUsageLimit`. Code, discount type/value and valid-from are read-only after creation.
- Customer redemption sends only `couponCode` and `orderReference`; it never sends a customer ID or order amount.
- Money returned by redemption endpoints is integer paise and is formatted to INR for display.
- Coupon validity inputs are converted from IST (`+05:30`) to ISO timestamps before submission.
- Customer history calls `/redemptions/me`; no customer ID is accepted from the browser.
- Admin redemption filters use the backend's supported `customerId`, `couponId`, `status`, `from`, `to` names. Customer and coupon IDs are optional filters.
- Admin overview deliberately does not display analytics because no analytics API is defined in the supplied SRS/TSD.
- There is no self-registration, payment/refund flow, order management, coupon import, webhook, or background job UI.

## Demo order references

The uploaded backend currently has these demo references in `config/demoOrders.js`:
`SK-ORDER-1001`, `SK-ORDER-1002`, `SK-ORDER-1003`, `SK-ORDER-1004`, `SK-ORDER-1005`, `SK-ORDER-ROUNDING`, `SK-ORDER-FLAT500`.

The frontend does not hardcode or present prices for these orders. Use the references actually configured in the backend. Replace backend sample catalogue entries with approved project data before acceptance testing.

## Notes

- Refresh cookie is HttpOnly and scoped by the backend to `/api/auth`; JavaScript never accesses it.
- If the backend runs on a different port/origin, update `VITE_API_BASE_URL` and backend `FRONTEND_URL` to match the actual frontend origin.
- No backend source file, environment file, database configuration or secret is included in this ZIP.
