const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const products = require("./public/products.json");

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index", {
    title: "Nike Store | Products",
    activePage: "home"
  });
});

app.get("/product/:id", (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) {
    return res.status(404).render("404", {
      title: "Product Not Found",
      activePage: ""
    });
  }

  res.render("product", {
    title: `${product.name} | Nike Store`,
    product,
    activePage: ""
  });
});

app.get("/api/products", (req, res) => {
  res.json(products);
});

app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page Not Found",
    activePage: ""
  });
});

app.listen(PORT, () => {
  console.log(`Nike Express app listening at http://localhost:${PORT}`);
});
