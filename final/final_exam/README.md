# CSC336 Web Technologies Lab Final

## Student information

- Name: Ahmer Ijaz
- Registration number: FA24-BCS-010
- N: 10
- P: 8
- Q: 3
- T: 1000 Rs.

P means 8 products are seeded. Q means the cart limit is 3 units of one product. T means shipping is free at a subtotal of 1000 Rs.

## Run the project

Requirements:

- Node.js
- MongoDB running locally, or a reachable MongoDB database
- MONGO_URI in `.env`
- SESSION_SECRET in `.env`

Optional:

- PORT in `.env`; it defaults to 3000

```powershell
cd final/final_exam
npm install
npm run seed
npm start
```

Open `http://localhost:3000`.

Copy `.env.example` to `.env` before running. Do not commit `.env`.

## Routes

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Render database products or “No products available” |
| GET | `/products/:id` | Render one product from MongoDB |
| GET | `/cart` | Render the server-session cart |
| POST | `/cart/add/:id` | Add a product and quantity |
| POST | `/cart/update/:id` | Update or remove a cart quantity |
| POST | `/cart/remove/:id` | Remove a cart item |
| POST | `/cart/clear` | Empty the cart |
| GET | `/shop` | Browse, search, filter, and sort products |
| GET | `/shop/category/:slug` | Browse one product collection |
| GET | `/auth/register` | Registration page |
| POST | `/auth/register` | Create a customer account |
| GET | `/auth/login` | Login page |
| POST | `/auth/login` | Authenticate a customer |
| POST | `/auth/logout` | End the session |
| GET | `/checkout` | Render checkout |
| POST | `/checkout` | Place an order |
| GET | `/account/orders` | Render customer orders |
| GET | `/admin` | Render the admin dashboard |
| GET, POST | `/admin/products...` | Manage products |
| GET, POST | `/admin/categories...` | Manage categories |
| GET, POST | `/admin/orders...` | Manage orders |

Unknown routes use the styled catch-all 404 handler. Unexpected server errors use the styled generic 500 handler.

## Changed files

- `app.js` — Express, session, flash, static files, middleware, route and error setup
- `server.js` — MongoDB startup and server launch
- `seed.js` — personalized, repeatable eight-product seeding
- `package.json` / `package-lock.json` — dependencies and start/seed scripts
- `.env.example` — environment-variable template
- `.gitignore` — environment and dependency exclusions
- `models/Product.js` — exam product schema
- `routes/storefront.js` — exact product route
- `routes/cart.js` — cart routes
- `controllers/storeController.js` — database-backed home and product pages
- `controllers/cartController.js` — server-session cart behavior
- `middlewares/viewLocals.js` — cart count and flash locals
- `middlewares/logger.js` — request logging
- `middlewares/errors.js` — 404 and generic 500 handling
- `views/index.ejs` — database product grid and empty state
- `views/cart.ejs` — cart items and totals
- `views/shop/product.ejs` — product details and add-to-cart form
- `views/shop/index.ejs` — shop grid and exact empty state
- `views/partials/header.ejs` — cart count and flash messages
- `views/partials/product-card.ejs` — product links, prices and add-to-cart form
- `views/layout.ejs` — shared page layout
- `views/404.ejs` — styled 404/product-not-found page
- `public/products.json` — eight realistic reference products
- `README.md` — this documentation

## AI tools

- GitHub Copilot / Copilot SDK
