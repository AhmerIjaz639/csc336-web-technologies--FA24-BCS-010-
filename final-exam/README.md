# Nike Store - CSC336 Final Exam

A Nike-inspired **learning e-commerce website** built with Express, EJS, vanilla JavaScript, CSS, MongoDB, and Mongoose. It demonstrates the same main web-app ideas as the MERN e-commerce reference: server-rendered shopping, session authentication, cart cookies, checkout/orders, admin tools, and a JWT-protected JSON API.

> This is a coursework demo, not an official Nike website. It does not process payments.

## What works

- Responsive storefront, product detail pages, category collections, search, sorting, and pagination.
- Registration, login, logout, hashed passwords, and MongoDB-backed sessions.
- Cookie-based shopping bag with add, update, remove, and clear actions. The cookie stores product IDs and quantities, not trusted prices.
- Authenticated checkout. The server reloads product prices from MongoDB, saves an order, and clears the bag.
- Customer order history.
- Session-protected admin panel for products, categories, orders, and changing the admin password.
- Local image uploads for product management (JPG, PNG, WebP; maximum 5 MB).
- JSON REST API with JWT authentication and admin-only management endpoints.
- Flash messages, shared EJS layout/partials, server-side validation, CSRF token checks for web forms, request logging, and centralized error handling.

## Run locally

**Requirements:** Node.js 20.19+ and MongoDB running locally (or a MongoDB connection string).

```powershell
cd final-exam
npm install
npm run seed
npm run dev
```

Open <http://localhost:3000>. `npm run seed` is safe to repeat: it adds sample collections/products that are missing and creates the demo admin only if that email does not already exist. It does not delete existing users or orders.

Demo admin:

| Email | Password |
|---|---|
| `admin@nikestore.test` | `NikeAdmin123!` |

Change this password at `/admin/change-password`. The demo login is for local learning only.

### Configure MongoDB and secrets

Defaults are in `config/default.json`; the `config` package reads environment overrides from `config/custom-environment-variables.json`.

```powershell
$env:NIKE_SHOP_MONGO_URI = "mongodb://127.0.0.1:27017/nike-store"
$env:NIKE_SHOP_PORT = "3000"
$env:NIKE_SHOP_SESSION_SECRET = "use-a-long-random-session-secret"
$env:NIKE_SHOP_JWT_SECRET = "use-a-different-long-random-jwt-secret"
$env:NIKE_ADMIN_PASSWORD = "choose-a-local-demo-password"
npm run seed
npm run dev
```

`NIKE_ADMIN_PASSWORD` is only used when the seed script first creates the admin account. Never use the example secrets or demo password on a public deployment.

## How to read the code

```text
server.js                         Connects to MongoDB, then starts the HTTP server
app.js                             Configures Express, middleware, EJS and route mounts
config/                            Default settings and environment variable mapping
models/                            Mongoose schemas: User, Category, Product, Order
middlewares/                      Session/JWT auth, CSRF, uploads, locals and errors
controllers/                       Request handling and business logic
routes/                            URL definitions grouped by feature
services/cart.js                   Parses cart cookies and recalculates totals from DB
views/                             EJS pages, layouts, and partials
public/css/style.css               Responsive page styling
public/js/script.js                Small browser-side confirmation enhancement
public/products.json               Sample catalogue used by the seed script
seed.js                            Adds sample data without wiping the database
```

There is a clear **route → controller → model/service → EJS or JSON response** flow. For example:

```text
POST /checkout
  -> routes/checkout.js checks the session
  -> controllers/checkoutController.js validates shipping details
  -> services/cart.js reads product IDs from the cookie and loads current DB prices
  -> models/Order.js saves an order with price snapshots
  -> response clears the cart cookie and redirects to /account/orders
```

## Architecture and concepts

### Express middleware order

`app.js` sets up EJS layouts, JSON/form body parsing, cookies, static files, request logging, and `express-session` backed by MongoDB through `connect-mongo`. The API routers are mounted before EJS-only locals and CSRF middleware. Storefront routes and admin routes follow; a 404 handler and centralized error handler finish the pipeline.

Middleware runs in order. A middleware either changes `req`/`res`, sends a response, or calls `next()`. `ensureAuthenticated` and `ensureAdmin` protect browser routes; `requireUser` and `requireAdmin` protect API routes.

### Mongoose models and relationships

- `User` stores a bcrypt hash, normalized email, and `customer`/`admin` role.
- `Category` has a generated slug; it groups products and powers navigation.
- `Product` references a category and stores a generated slug, price, image, and featured flag.
- `Order` references its customer and stores product/quantity/price snapshots plus shipping information and status.

`populate()` joins referenced documents for display. An order copies each price at purchase time so later catalogue price changes do not rewrite order history.

### Sessions, cookies, and JWT

- **Session:** EJS login saves a small user object in `req.session.user`. The session record is stored in MongoDB; the browser receives an HTTP-only session ID cookie.
- **Cart cookie:** `nike_cart` contains only product IDs and integer quantities. `services/cart.js` validates the cookie and gets prices from MongoDB every time it calculates the total.
- **JWT:** `POST /api/auth` returns a signed token. API clients pass it in `x-auth-token`; `requireUser` accepts any valid account and `requireAdmin` additionally checks the admin role.
- **CSRF:** EJS forms include a session-bound token. API calls use JWT authorization and are mounted outside the form CSRF middleware.

There is no Redis or response/query cache. `connect-mongo` is a **session store**, not a cache.

### EJS, CSS, and JavaScript

`views/layout.ejs` is the shared storefront shell. It includes the head, header, flash messages, page body, footer, and browser script. Admin pages use `views/admin-layout.ejs`. Repeated product markup lives in `views/partials/product-card.ejs`. EJS `<%= value %>` escapes output; `<%- body %>` inserts the already-rendered page into its layout. The browser JavaScript is intentionally small because routes/forms handle the core shopping behavior on the server.

## Routes

### Browser pages

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Featured products and collection links |
| GET | `/shop` | Catalogue, search, filters, sorting, pagination |
| GET | `/shop/category/:slug` | One collection |
| GET | `/product/:slug` | Product detail |
| GET | `/cart` | Current bag |
| POST | `/cart/add/:id` | Add a product |
| POST | `/cart/update/:id` | Change quantity |
| POST | `/cart/remove/:id` | Remove an item |
| GET/POST | `/auth/register`, `/auth/login` | Account registration and login |
| POST | `/auth/logout` | End the session |
| GET/POST | `/checkout` | Create an order (login required) |
| GET | `/account/orders` | Current customer's order history |
| GET | `/admin` | Admin overview |
| GET/POST | `/admin/products...` | Admin product management |
| GET/POST | `/admin/categories...` | Admin collection management |
| GET/POST | `/admin/orders...` | Admin order/status management |

### JSON API

The API base path is `/api`. Admin-protected endpoints require `x-auth-token: <JWT>`.

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth` | Public login; returns JWT |
| POST | `/api/auth/change-password` | Admin |
| GET | `/api/products` | Public product list; `?featured=true` supported |
| POST / PUT / DELETE | `/api/products...` | Admin |
| GET | `/api/categories` | Public |
| POST / DELETE | `/api/categories...` | Admin |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id/status` | Admin |
| POST | `/api/shop/register`, `/api/shop/login` | Public customer account endpoints |
| GET | `/api/shop/me`, `/api/shop/orders` | Any logged-in user |
| POST | `/api/shop/orders` | Any logged-in user |
| GET | `/api/shop/home`, `/api/shop/products...` | Public customer catalogue |

## Viva quick explanations

**Why separate routes and controllers?** Routes describe URLs and middleware. Controllers implement each request's behavior, making routing easy to scan and business logic easier to find and test.

**What is Mongoose?** An ODM: schemas describe document shape and validation, while models provide methods such as `find`, `create`, and `findById`.

**Session versus JWT?** The storefront uses a session ID cookie and server-side session data. The JSON API uses a signed token that the client sends in a header; its middleware verifies the token and role.

**Why is the cart not trusted?** The browser can change its own cookie. It holds only product IDs and quantities; checkout reloads product documents and prices on the server.

**What does `populate()` do?** It replaces a stored MongoDB ObjectId reference with the referenced document fields needed by the page/API.

**What does `next()` do?** It passes control to the next middleware/route handler. Passing an error to `next(error)` enters the centralized error handler.

**Where is the cache?** There is no application cache. MongoDB stores users, products, categories, orders, and sessions; browser cookies hold the session ID and cart state.

**Does checkout charge a card?** No. It validates shipping details and saves a demo order; no payment provider or payment details are involved.

## Notes

- Product photos in the starter dataset use external image URLs. Uploaded admin images are served locally from `public/uploads/`.
- The admin upload route validates file extension, MIME type, and maximum size. Production systems should additionally inspect actual file contents and use a managed image store.
- Use HTTPS, strong environment secrets, a production MongoDB setup, backups, and monitoring before any real deployment.
