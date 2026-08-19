# ⚡ Zoop — quick-commerce, delivered in minutes

A Zepto-style quick-commerce app: browse a catalog, add to cart, checkout, and
track your order — plus role-protected admin routes for products, categories,
dark stores, inventory and order fulfilment. Checkout uses the customer's
coordinates to allocate the nearest active dark store that can fulfil the basket.

**Stack:** Java 17 + Spring Boot 3 (REST API, Spring Security + JWT) · PostgreSQL 16 ·
React 18 + Vite (unified role-based web app) · Docker Compose

## Project layout

```
zoop/
├── docker-compose.yml     # spins up PostgreSQL, backend and one web app
├── backend/                # Spring Boot API (port 8080)
└── frontend/                # customer + admin React routes (port 5173)
```

## Run it (you already have Docker)

```bash
cd zoop
docker compose up --build
```

Open only **http://localhost:5173**. The same login page routes customers to the
store and administrators to `/admin`. The API remains available internally at
http://localhost:8080/api for development and testing.

PostgreSQL is intentionally not published on a Windows host port. The backend
connects to it through the internal Docker network, avoiding conflicts with any
local PostgreSQL installation already using port 5432.

First boot seeds the database automatically with:
- Admin login: `admin@zoop.app` / `Admin@123`
- Three Bengaluru dark stores (Koramangala, HSR Layout and Indiranagar)
- One demo rider assigned to each dark store
- 4 categories and 10 products stocked at every store

Create a normal customer account from the "Create an account" link. Logging in
with the seeded administrator automatically opens the admin dashboard.
New customer registration is completed only after a six-digit email-or-phone
verification step. The login accepts either the registered email or phone number.
Registration and forgot-password show a local demo OTP by default. To send a real
registration email, set `SMTP_ENABLED=true`, `SMTP_USERNAME` and `SMTP_PASSWORD`
(an app password for Gmail) before starting Compose. Phone OTP requires an SMS
provider and intentionally remains demo-only in this placement build.

## Role-based access

| Role | Frontend routes | Backend routes |
|---|---|---|
| Public | `/`, `/login`, `/register` | Authentication and catalog GET endpoints |
| Customer | `/checkout`, `/orders/**` | `/api/cart/**`, `/api/orders/**` |
| Admin | `/admin/**` | `/api/admin/**` |

Customers also have `/support`; callback/message requests appear in the admin
console at `/admin/support`.

React route guards provide the correct navigation experience. Spring Security
performs the real authorization using the JWT role, so manually entering an
admin URL or calling an admin API as a customer still fails.

## How checkout works

1. Customer adds items to their server-side cart and supplies a validated delivery location.
2. A checkout preview verifies nearby stock and shows the store, fee and ETA before confirmation.
3. The backend calculates the Haversine distance to every active store inside
   the configured service radius and considers them nearest-first.
4. Inventory rows are locked during checkout. The nearest store with every item
   reserves the basket atomically, preventing overselling under concurrent orders.
5. The order receives a distance-based delivery ETA, seeded rider and fulfilment store.
6. If no nearby store can fulfil the basket, checkout fails without partially deducting stock.
7. Delivery fee is a flat ₹19, waived above ₹199 (both configurable in
   `backend/src/main/resources/application.yml` under `app.delivery`).

Customers can cancel for 60 seconds after placing an order. The deadline is
enforced by the backend, not only the browser countdown. Cancellation locks and
restores every reserved inventory row in the same database transaction.

Order status flows: `PLACED → CONFIRMED → PACKED → OUT_FOR_DELIVERY → DELIVERED`
(or `CANCELLED`), updated from the admin console's Orders page.

## Running without Docker (local dev)

**Backend**
```bash
cd backend
# needs a local Postgres reachable at localhost:5432, db "zoop", user/pass "zoop"
mvn spring-boot:run
```

**Unified web app**
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:8080/api
npm run dev             # http://localhost:5173
```

## API surface (selected)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register/start` | public | validate details and start registration OTP |
| POST | `/api/auth/register/verify` | public | verify OTP and create the customer account |
| POST | `/api/auth/login` | public | log in, returns JWT + role |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password` | public | demo OTP password recovery |
| GET  | `/api/categories` | public | list categories |
| GET  | `/api/products?categoryId=&q=` | public | browse / search products |
| GET/POST/PUT/DELETE | `/api/cart`, `/api/cart/items/{id}` | customer | manage cart |
| POST | `/api/orders` | customer | place order from cart |
| POST | `/api/orders/preview` | customer | validate stock/location and preview ETA before confirmation |
| GET  | `/api/orders`, `/api/orders/{id}` | customer | view own orders |
| POST | `/api/orders/{id}/cancel` | customer | cancel an eligible order and restore stock |
| POST/PUT/DELETE | `/api/admin/products`, `/api/admin/categories` | admin | catalog management |
| PUT  | `/api/admin/inventory` | admin | set stock per store/product |
| GET  | `/api/admin/orders`, PUT `/api/admin/orders/{id}/status` | admin | fulfil orders |
| GET  | `/api/admin/dashboard/stats` | admin | revenue, order counts, low-stock alerts |
| GET/POST | `/api/support` | customer | create/list message or callback requests |
| GET/PUT | `/api/admin/support/**` | admin | process the customer support queue |
| GET | `/api/admin/customers` | admin | list registered customers and order counts |

All `/api/admin/**` routes require `ADMIN`; cart and customer-order routes
require `CUSTOMER`. These checks are enforced by the backend, not only the UI.

## Quick-commerce safeguards included

- Geo-based nearest-store allocation within a configurable service radius
- Location-aware catalog stock that refreshes every 10 seconds
- Pessimistic inventory locks plus entity versioning to prevent overselling
- Cart locking to prevent duplicate simultaneous checkout by one customer
- Transactional reservation and cancellation stock restoration
- Enforced forward-only order-status transitions
- Distance-based ETA shown in customer and admin routes
- Customer order polling every 15 seconds
- Seeded rider assignment and customer-visible rider contact/vehicle details
- Admin support queue for message and callback requests
- Clearly labelled customer messages, admin replies and 10-second customer polling
- Cart price-change warnings plus final-total revalidation before placement
- Checkout map preview with a pin at the selected delivery coordinates
- Free-delivery threshold/remaining amount visible before order confirmation
- OTP-gated new-account creation (real SMTP email optional; local demo fallback)

## Demo boundary

Zoop performs real database-backed stock reservation, cancellation restoration,
role authorization and order workflow transitions. Physical delivery, live rider
GPS, SMS OTP, payments and automatic telephone calls are not connected to third-
party providers in this college demo. Registration email OTP can be delivered
through configured SMTP; otherwise the local demo code is shown. A callback
request is sent to the admin queue, where the admin can click the customer's
telephone link.

## Things to harden before real production use

- Rotate `JWT_SECRET` and set it via a real secrets manager, not the compose file.
- Add refresh tokens / shorter access-token lifetimes.
- Add rate limiting and request validation hardening on the API gateway/proxy layer.
- Wire up a real payment provider (this build assumes prepaid-by-default / COD-style flow with no payment step).
- Replace browser polling with WebSocket/SSE events and delivery-partner GPS tracking.
- Add an idempotency key at the checkout boundary for retry-safe mobile clients.
- Add image upload/storage (currently products just take an `imageUrl` string; the UI falls back to an emoji per category if it's blank).

The demo seeder is idempotent: it adds missing stores, products, inventory rows
and riders without deleting existing customers or orders. Use
`docker compose down -v` only when you intentionally want a completely fresh database.

Enjoy — and happy shipping. ⚡
