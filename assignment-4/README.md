# Assignment 4 — A Real Backend: API, Database, and Login

This folder contains my Assignment 4 submission for CSC336 Web Technologies.

## Reference Website

Same reference site as Assignment 2.

## Run

Requirements: Node.js and MongoDB running locally.

```powershell
cd assignment-4
npm install
npm run seed
npm start
```

Open `http://localhost:3000`. The app uses MongoDB at
`mongodb://127.0.0.1:27017/csc336_assignment4` by default. Set `MONGODB_URI`
to use another MongoDB connection. Set `JWT_SECRET` before deploying outside
local development.

The database is seeded from `server/seed-products.json`; the browser loads
products only from the database-backed `/api/products` routes. Register an
account at `/register`, sign in at `/login`, and use checkout to create an order.
The order endpoint requires the login token and calculates prices from database
records rather than trusting cart prices.

## API

- `GET /api/products` — list database products.
- `GET /api/products/:id` — retrieve one product.
- `POST /api/auth/register` and `POST /api/auth/login` — create an account or
  receive a signed login token.
- `POST /api/orders` — create an order for the signed-in user; requires the
  `x-auth-token` request header.

`server/README.md` contains backend setup details. Add the successful Network
tab or API-client screenshot to the completion PDF before submission.
