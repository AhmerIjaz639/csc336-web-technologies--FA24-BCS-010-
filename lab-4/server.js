const express = require("express");
const path = require("node:path");

const app = express();
const port = process.env.PORT || 3001;
const products = [
  { id: 1, name: "Air Max 90", category: "Shoes", price: 130 },
  { id: 2, name: "Air Force 1 '07", category: "Shoes", price: 115 },
  { id: 3, name: "Bridgeway Run", category: "Shoes", price: 105 },
  { id: 4, name: "Bridgeway Hoodie", category: "Clothing", price: 75 },
  { id: 5, name: "Elemental Backpack", category: "Bags", price: 55 }
];

app.use(express.static(path.join(__dirname, "public")));
app.get("/api/products", (req, res) => res.status(200).json(products));

if (require.main === module) {
  app.listen(port, () => console.log(`Lab 4 server running at http://localhost:${port}`));
}

module.exports = app;
