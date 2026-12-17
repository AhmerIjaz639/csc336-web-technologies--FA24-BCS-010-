const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("config");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

function makeToken(user) {
  return jwt.sign(
    { user: { id: String(user._id), role: user.role } },
    config.get("jwtSecret"),
    { expiresIn: "10h" }
  );
}

function publicUser(user) {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role };
}

exports.login = async function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const user = email ? await User.findOne({ email }) : null;
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  res.json({ token: makeToken(user), user: publicUser(user) });
};

exports.register = async function register(req, res) {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (
    !name ||
    name.length > 80 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length < 8
  ) {
    return res.status(400).json({ message: "Name, email, and an 8-character password are required." });
  }
  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(409).json({ message: "That email is already registered." });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12)
  });
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
};

exports.me = async function me(req, res) {
  const user = await User.findById(req.apiUser.id).select("name email role").lean();
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json(publicUser(user));
};

exports.listProducts = async function listProducts(req, res) {
  const filter = {};
  if (req.query.featured === "true") filter.featured = true;
  const products = await Product.find(filter).populate("category", "name slug").sort("name").lean();
  res.json(products);
};

exports.shopHome = async function shopHome(req, res) {
  const [categories, featured] = await Promise.all([
    Category.find().sort("name").lean(),
    Product.find({ featured: true }).populate("category", "name slug").sort("-createdAt").limit(8).lean()
  ]);
  res.json({ categories, featured });
};

exports.shopProducts = async function shopProducts(req, res) {
  const pageSize = 10;
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const filter = {};
  if (typeof req.query.category === "string" && req.query.category) {
    const category = await Category.findOne({ slug: req.query.category }).lean();
    if (!category) return res.json({ products: [], page: 1, totalPages: 0, total: 0 });
    filter.category = category._id;
  }
  if (typeof req.query.search === "string" && req.query.search.trim()) {
    const text = req.query.search.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: text, $options: "i" };
  }
  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate("category", "name slug")
    .sort("name")
    .skip((page - 1) * pageSize)
    .limit(pageSize)
    .lean();
  res.json({ products, page, totalPages: Math.ceil(total / pageSize), total });
};

exports.shopProduct = async function shopProduct(req, res) {
  const product = await Product.findById(req.params.id).populate("category", "name slug").lean();
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json(product);
};

exports.createProduct = async function createProduct(req, res) {
  const product = await Product.create({
    ...req.body,
    featured: req.body.featured === "true" || req.body.featured === "on",
    image: req.file ? `/uploads/${req.file.filename}` : req.body.image
  });
  res.status(201).json(product);
};

exports.updateProduct = async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  const fields = ["name", "subtitle", "description", "category", "price", "alt"];
  for (const field of fields) {
    if (req.body[field] !== undefined) product.set(field, req.body[field]);
  }
  if (req.body.featured !== undefined) {
    product.featured = req.body.featured === "true" || req.body.featured === "on";
  }
  if (req.file) product.image = `/uploads/${req.file.filename}`;
  await product.save();
  res.json(product);
};

exports.deleteProduct = async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json({ message: "Product deleted." });
};

exports.listCategories = async function listCategories(req, res) {
  const categories = await Category.find().sort("name").lean();
  res.json(categories);
};

exports.createCategory = async function createCategory(req, res) {
  const category = await Category.create(req.body);
  res.status(201).json(category);
};

exports.deleteCategory = async function deleteCategory(req, res) {
  if (await Product.exists({ category: req.params.id })) {
    return res.status(409).json({ message: "Move or delete its products before deleting this collection." });
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found." });
  res.json({ message: "Category deleted." });
};

exports.listOrders = async function listOrders(req, res) {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort("-createdAt")
    .lean();
  res.json(orders);
};

exports.updateOrderStatus = async function updateOrderStatus(req, res) {
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: "Choose a valid order status." });
  }
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!order) return res.status(404).json({ message: "Order not found." });
  res.json(order);
};

exports.customerOrders = async function customerOrders(req, res) {
  const orders = await Order.find({ user: req.apiUser.id }).sort("-createdAt").lean();
  res.json(orders);
};

exports.changePassword = async function changePassword(req, res) {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");
  if (!currentPassword || newPassword.length < 8) {
    return res.status(400).json({ message: "Current password and a new password of at least 8 characters are required." });
  }
  const user = await User.findById(req.apiUser.id);
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: "Current password is incorrect." });
  }
  if (await bcrypt.compare(newPassword, user.password)) {
    return res.status(400).json({ message: "Choose a password different from your current password." });
  }
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: "Password changed." });
};

exports.placeCustomerOrder = async function placeCustomerOrder(req, res) {
  const requestedItems = req.body.items;
  const shippingInfo = req.body.shippingInfo || {};
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 30) {
    return res.status(400).json({ message: "Provide at least one product in your order." });
  }
  const email = String(shippingInfo.email || "").trim().toLowerCase();
  const phone = String(shippingInfo.phone || "").trim();
  const address = String(shippingInfo.address || "").trim();
  if (
    typeof shippingInfo.fullName !== "string" ||
    !shippingInfo.fullName.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.replace(/\D/g, "").length < 7 ||
    !address
  ) {
    return res.status(400).json({ message: "Complete the required shipping information." });
  }

  const orderItems = [];
  for (const requestedItem of requestedItems) {
    if (!requestedItem || typeof requestedItem !== "object") {
      return res.status(400).json({ message: "Each order item must include a product and quantity." });
    }
    const quantity = Number.parseInt(requestedItem.quantity, 10);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: "Each quantity must be between 1 and 99." });
    }
    const product = await Product.findById(requestedItem.productId);
    if (!product) return res.status(400).json({ message: "A product in this order no longer exists." });
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.image,
      quantity,
      price: product.price
    });
  }

  const order = await Order.create({
    user: req.apiUser.id,
    items: orderItems,
    total: orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    shippingInfo: { fullName: shippingInfo.fullName, email, phone, address }
  });
  res.status(201).json(order);
};
