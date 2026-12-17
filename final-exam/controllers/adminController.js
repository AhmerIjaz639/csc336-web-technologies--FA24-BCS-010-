const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const Category = require("../models/Category");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80";

function productFormData(body, file, currentImage) {
  const submittedImage = String(body.image || "").trim();
  return {
    name: String(body.name || "").trim(),
    subtitle: String(body.subtitle || "").trim(),
    description: String(body.description || "").trim(),
    category: body.category,
    price: Number(body.price),
    image: file
      ? `/uploads/${file.filename}`
      : submittedImage || currentImage || DEFAULT_IMAGE,
    alt: String(body.alt || "").trim(),
    featured: body.featured === "on"
  };
}

function deleteUploadedImage(image) {
  if (!image || !image.startsWith("/uploads/")) return;
  const uploadDirectory = path.resolve(__dirname, "../public/uploads");
  const filePath = path.resolve(uploadDirectory, image.slice("/uploads/".length));
  if (filePath.startsWith(uploadDirectory + path.sep) && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

exports.dashboard = async function dashboard(req, res) {
  const [productCount, categoryCount, userCount, orderCount, recentOrders] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments(),
    Order.countDocuments(),
    Order.find().sort("-createdAt").limit(5).populate("user", "name email").lean()
  ]);
  res.render("admin/dashboard", {
    title: "Store dashboard",
    productCount,
    categoryCount,
    userCount,
    orderCount,
    recentOrders
  });
};

exports.products = async function products(req, res) {
  const products = await Product.find().populate("category").sort("-createdAt").lean();
  res.render("admin/products/index", { title: "Manage products", products });
};

exports.newProduct = async function newProduct(req, res) {
  const categories = await Category.find().sort("name").lean();
  res.render("admin/products/form", { title: "Add product", product: null, categories });
};

exports.createProduct = async function createProduct(req, res) {
  await Product.create(productFormData(req.body, req.file));
  req.flash("success", "Product created.");
  res.redirect("/admin/products");
};

exports.editProduct = async function editProduct(req, res) {
  const [product, categories] = await Promise.all([
    Product.findById(req.params.id).lean(),
    Category.find().sort("name").lean()
  ]);
  if (!product) {
    req.flash("error", "Product not found.");
    return res.redirect("/admin/products");
  }
  res.render("admin/products/form", { title: "Edit product", product, categories });
};

exports.updateProduct = async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    req.flash("error", "Product not found.");
    return res.redirect("/admin/products");
  }
  const oldImage = product.image;
  product.set(productFormData(req.body, req.file, product.image));
  await product.save();
  if (req.file) deleteUploadedImage(oldImage);
  req.flash("success", "Product updated.");
  res.redirect("/admin/products");
};

exports.deleteProduct = async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    req.flash("error", "Product not found.");
    return res.redirect("/admin/products");
  }
  deleteUploadedImage(product.image);
  req.flash("success", "Product deleted.");
  res.redirect("/admin/products");
};

exports.categories = async function categories(req, res) {
  const categories = await Category.find().sort("name").lean();
  res.render("admin/categories/index", { title: "Manage collections", categories });
};

exports.createCategory = async function createCategory(req, res) {
  await Category.create({ name: req.body.name, description: req.body.description });
  req.flash("success", "Collection created.");
  res.redirect("/admin/categories");
};

exports.deleteCategory = async function deleteCategory(req, res) {
  const productCount = await Product.countDocuments({ category: req.params.id });
  if (productCount > 0) {
    req.flash("error", "Move or delete this collection's products before deleting it.");
    return res.redirect("/admin/categories");
  }
  await Category.findByIdAndDelete(req.params.id);
  req.flash("success", "Collection deleted.");
  res.redirect("/admin/categories");
};

exports.orders = async function orders(req, res) {
  const orders = await Order.find().populate("user", "name email").sort("-createdAt").lean();
  res.render("admin/orders/index", { title: "Manage orders", orders });
};

exports.orderDetails = async function orderDetails(req, res) {
  const order = await Order.findById(req.params.id).populate("user", "name email").lean();
  if (!order) {
    req.flash("error", "Order not found.");
    return res.redirect("/admin/orders");
  }
  res.render("admin/orders/details", { title: "Order details", order });
};

exports.updateOrderStatus = async function updateOrderStatus(req, res) {
  const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!validStatuses.includes(req.body.status)) {
    req.flash("error", "Choose a valid order status.");
    return res.redirect(`/admin/orders/${req.params.id}`);
  }
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!order) {
    req.flash("error", "Order not found.");
    return res.redirect("/admin/orders");
  }
  req.flash("success", "Order status updated.");
  res.redirect(`/admin/orders/${order._id}`);
};

exports.passwordPage = function passwordPage(req, res) {
  res.render("admin/change-password", { title: "Change password" });
};

exports.changePassword = async function changePassword(req, res) {
  const currentPassword = String(req.body.currentPassword || "");
  const newPassword = String(req.body.newPassword || "");
  const confirmPassword = String(req.body.confirmPassword || "");
  const user = await User.findById(req.session.user._id);

  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    req.flash("error", "Current password is incorrect.");
    return res.redirect("/admin/change-password");
  }
  if (newPassword.length < 8 || newPassword !== confirmPassword) {
    req.flash("error", "New passwords must match and contain at least 8 characters.");
    return res.redirect("/admin/change-password");
  }
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  req.flash("success", "Password changed successfully.");
  res.redirect("/admin/change-password");
};
