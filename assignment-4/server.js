const express = require("express");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Product, User, Order } = require("./server/models");
const { jwtSecret, requireAuth } = require("./server/auth");

const app = express();
const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/csc336_assignment4";

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views", "views"));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => res.render("index", { title: "Nike Store | Products" }));
app.get("/product/:id", (req, res) => res.render("product", {
  title: "Product | Nike Store",
  productId: req.params.id
}));
app.get("/login", (req, res) => res.render("auth", { title: "Sign In | Nike Store", mode: "login" }));
app.get("/register", (req, res) => res.render("auth", { title: "Create Account | Nike Store", mode: "register" }));

app.get("/api/products", async (req, res, next) => {
  try {
    const products = await Product.find().select("-_id productId name subtitle category price image alt").lean();
    return res.json(products.map(({ productId, ...product }) => ({ id: productId, ...product })));
  } catch (error) {
    return next(error);
  }
});

app.get("/api/products/:id", async (req, res, next) => {
  try {
    const product = await Product.findOne({ productId: req.params.id })
      .select("-_id productId name subtitle category price image alt").lean();
    if (!product) return res.status(404).json({ message: "Product not found." });
    const { productId, ...details } = product;
    return res.json({ id: productId, ...details });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!name || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ message: "Enter a name, valid email, and password of 8–72 characters." });
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
    const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "2h" });
    return res.status(201).json({ token, user: { name: user.name, email: user.email } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    return next(error);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "2h" });
    return res.json({ token, user: { name: user.name, email: user.email } });
  } catch (error) {
    return next(error);
  }
});

app.post("/api/orders", requireAuth, async (req, res, next) => {
  try {
    const { items, shippingInfo } = req.body;
    const validShipping = shippingInfo && ["fullName", "email", "phone", "address"]
      .every((field) => typeof shippingInfo[field] === "string" && shippingInfo[field].trim());
    if (!Array.isArray(items) || items.length === 0 || !validShipping ||
        items.some((item) => !item || typeof item.id !== "string" ||
          !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99)) {
      return res.status(400).json({ message: "Provide cart items and complete shipping details." });
    }

    const productIds = [...new Set(items.map((item) => item.id))];
    const products = await Product.find({ productId: { $in: productIds } }).lean();
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: "The cart contains an unavailable product." });
    }
    const productsById = new Map(products.map((product) => [product.productId, product]));
    const orderItems = items.map((item) => {
      const product = productsById.get(item.id);
      return {
        productId: product.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity
      };
    });
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({
      user: req.userId,
      items: orderItems,
      total,
      shippingInfo: {
        fullName: shippingInfo.fullName.trim(),
        email: shippingInfo.email.trim(),
        phone: shippingInfo.phone.trim(),
        address: shippingInfo.address.trim()
      }
    });
    return res.status(201).json({ message: "Order placed.", orderId: order.id, total });
  } catch (error) {
    return next(error);
  }
});

app.use((error, req, res, next) => {
  console.error("Request failed:", error);
  if (res.headersSent) return next(error);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

async function start() {
  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("Set JWT_SECRET before starting in production.");
  }
  await mongoose.connect(mongoUri);
  app.listen(port, () => console.log(`Assignment 4 server running at http://localhost:${port}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Could not start the server:", error);
    process.exitCode = 1;
  });
}

module.exports = app;
