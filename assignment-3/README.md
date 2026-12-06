# Assignment 3 — Interactive E-commerce Website

This folder contains my Assignment 3 submission for CSC336 Web Technologies.

## Reference Website

Same reference site as Assignment 2.

## Task
Add JavaScript functionality including cart management, form validation, and dynamic product loading using Fetch API.

## Express Structure

- `server.js` - Express server, routes, product data, and `/api/products` endpoint
- `views/` - EJS templates
- `views/partials/` - shared head, header, footer, and product card templates
- `public/css/` - shared stylesheet
- `public/js/` - filtering, sorting, cart, checkout validation, and Fetch API JavaScript
- `public/products.json` - product catalog fetched by the browser
- `public/cart.html` and `public/checkout.html` - shopping cart and checkout pages

## Routes

- `/` - Product listing page
- `/product/:id` - Product detail page
- `/api/products` - JSON product list
- `/cart.html` - Cart with editable quantities, removal, and a live subtotal
- `/checkout.html` - Client-side validated demo checkout

## Run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

The cart is held in JavaScript memory and saved to browser local storage so it remains
available when navigating between pages or refreshing. Product cards are rendered from
`products.json` with the Fetch API. Checkout validates the customer's name, email, phone,
and delivery address in the browser; it does not submit payment or personal data to a server.

`Assignment_03_Ahmer_Ijaz.pdf` contains the implementation summary and browser-test results.
The browser tests recorded zero console or page errors. A screenshot of Chrome DevTools
Console still needs to be added if a visible console screenshot is required by the submission.
