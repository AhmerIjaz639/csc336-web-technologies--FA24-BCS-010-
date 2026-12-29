# CSC336 Web Technologies Lab Final

## Student information

- Name: Ahmer Ijaz
- Registration number: FA24-BCS-010
- N: 10
- P: 8
- Q: 3
- T: Rs. 1000

## Project locations

- Baseline Assignment 2 copy: `final/assignment2/`
- Express, EJS, MongoDB and cart project: `final/final_exam/`

## Run the project

```powershell
cd final/final_exam
npm install
npm run seed
npm start
```

Copy `final/final_exam/.env.example` to `final/final_exam/.env`.

Required environment variables:

- `MONGO_URI=mongodb://127.0.0.1:27017/nike-store`
- `SESSION_SECRET=replace-with-a-long-random-secret`
- `PORT=3000` is optional and defaults to 3000

Open `http://localhost:3000`.

## Route list

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Render database products or `No products available` |
| GET | `/products/:id` | Render one product page |
| GET | `/cart` | Render the server-session cart |
| POST | `/cart/add/:id` | Add a product to the cart |
| POST | `/cart/update/:id` | Update or remove a cart quantity |
| POST | `/cart/remove/:id` | Remove an item |
| POST | `/cart/clear` | Clear the cart |
| GET | `/shop` | Shop, search, filter and sort products |
| GET | `/shop/category/:slug` | Browse a collection |
| GET | `/auth/register` | Register a customer |
| POST | `/auth/register` | Create a customer |
| GET | `/auth/login` | Customer login page |
| POST | `/auth/login` | Authenticate a customer |
| POST | `/auth/logout` | End the session |
| GET | `/checkout` | Checkout page |
| POST | `/checkout` | Create an order |
| GET | `/account/orders` | Customer order history |
| GET | `/admin` | Admin dashboard |
| GET/POST | `/admin/products...` | Manage products |
| GET/POST | `/admin/categories...` | Manage categories |
| GET/POST | `/admin/orders...` | Manage orders |

Unknown URLs use the catch-all styled 404 handler. Unexpected server errors use the styled generic 500 handler.

## Changed files

See `final/final_exam/` for the implementation. Important changed files include:

- `app.js` and `server.js`
- `package.json` and `package-lock.json`
- `.env.example`
- `seed.js`
- `models/Product.js`
- `routes/storefront.js`
- `routes/cart.js`
- `controllers/storeController.js`
- `controllers/cartController.js`
- `middlewares/viewLocals.js`
- `middlewares/logger.js`
- `middlewares/errors.js`
- `views/index.ejs`
- `views/shop/product.ejs`
- `views/cart.ejs`
- `views/partials/header.ejs`
- `views/partials/product-card.ejs`
- `public/css/style.css`
- `public/products.json`

## AI tools

- GitHub Copilot / Copilot SDK
