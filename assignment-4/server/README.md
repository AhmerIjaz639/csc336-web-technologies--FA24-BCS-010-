# Backend setup

This is a small Express and MongoDB backend. It expects Node.js and a running
MongoDB instance (local default: `mongodb://127.0.0.1:27017/csc336_assignment4`).
From `assignment-4/`, run `npm install`, `npm run seed`, and `npm start`.

The seed command inserts the sample catalog from `server/seed-products.json`
only when the database has no products. The API reads catalog, account, and
order data from MongoDB. Configure `MONGODB_URI`, `JWT_SECRET`, and `PORT` with
environment variables as needed. Set `JWT_SECRET` to a private, long value
outside local development.
