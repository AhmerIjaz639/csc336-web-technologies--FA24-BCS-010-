const mongoose = require("mongoose");
const Product = require("../models/Product");

const MAX_CART_QUANTITY = 3;
const FREE_SHIPPING_MINIMUM = 1000;
const SHIPPING_COST = 200;

function ensureCart(req) {
  if (!Array.isArray(req.session.cart)) req.session.cart = [];
  return req.session.cart;
}

function redirectBack(req, res) {
  return res.redirect(req.get("referer") || "/");
}

exports.show = async function show(req, res) {
  const cart = ensureCart(req);
  const ids = cart.map((item) => item.productId);
  const products = ids.length
    ? await Product.find({ _id: { $in: ids } }).lean()
    : [];

  const foundIds = new Set(products.map((product) => String(product._id)));
  const removedMissingItem = cart.some((item) => !foundIds.has(item.productId));
  if (removedMissingItem) {
    req.session.cart = cart.filter((item) => foundIds.has(item.productId));
    if (!Array.isArray(res.locals.flash.error)) res.locals.flash.error = [];
    res.locals.flash.error.push("A deleted product was removed from your cart.");
    res.locals.errorMessages = res.locals.flash.error;
  }

  const liveCart = req.session.cart;
  const productById = new Map(products.map((product) => [String(product._id), product]));
  const items = liveCart
    .map((item) => {
      const product = productById.get(item.productId);
      return product ? { product, qty: item.qty, lineTotal: product.price * item.qty } : null;
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_MINIMUM ? 0 : (subtotal > 0 ? SHIPPING_COST : 0);
  const grandTotal = subtotal + shipping;
  const freeShippingRemaining = subtotal > 0 && subtotal < FREE_SHIPPING_MINIMUM
    ? FREE_SHIPPING_MINIMUM - subtotal
    : 0;
  const cartCount = liveCart.reduce((count, item) => count + Number(item.qty || 0), 0);
  res.locals.cartCount = cartCount;

  res.render("cart", {
    title: "Your cart",
    items,
    subtotal,
    shipping,
    shippingLabel: shipping === 0 && subtotal > 0 ? "Free" : shipping,
    grandTotal,
    freeShippingRemaining
  });
};

exports.add = async function add(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    req.flash("error", "Product not found.");
    return res.redirect("/");
  }

  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    req.flash("error", "Product not found.");
    return res.redirect("/");
  }
  if (product.stock <= 0) {
    req.flash("error", `${product.name} is currently out of stock.`);
    return redirectBack(req, res);
  }

  const requestedQty = Number.parseInt(req.body.quantity, 10);
  const quantity = Number.isInteger(requestedQty) ? requestedQty : 1;
  if (quantity < 1) {
    req.flash("error", "Quantity must be at least 1.");
    return redirectBack(req, res);
  }

  const cart = ensureCart(req);
  const existing = cart.find((item) => item.productId === String(product._id));
  const currentQty = existing ? existing.qty : 0;
  const limit = Math.min(MAX_CART_QUANTITY, product.stock);
  if (currentQty + quantity > limit) {
    req.flash("error", `The limit for ${product.name} is ${limit}.`);
    return redirectBack(req, res);
  }

  if (existing) existing.qty += quantity;
  else cart.push({ productId: String(product._id), qty: quantity });

  req.flash("success", `${product.name} added to cart`);
  return redirectBack(req, res);
};

exports.update = async function update(req, res) {
  const cart = ensureCart(req);
  const item = cart.find((entry) => entry.productId === req.params.id);
  if (!item) {
    req.flash("error", "That item is not in your cart.");
    return res.redirect("/cart");
  }

  const quantity = Number.parseInt(req.body.quantity, 10);
  if (Number.isInteger(quantity) && quantity <= 0) {
    req.session.cart = cart.filter((entry) => entry.productId !== req.params.id);
    req.flash("success", "Item removed from your cart.");
    return res.redirect("/cart");
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    req.flash("error", "Quantity must be zero or a positive whole number.");
    return res.redirect("/cart");
  }

  if (!mongoose.isValidObjectId(req.params.id)) {
    req.flash("error", "Product not found.");
    return res.redirect("/cart");
  }
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    req.session.cart = cart.filter((entry) => entry.productId !== req.params.id);
    req.flash("error", "A deleted product was removed from your cart.");
    return res.redirect("/cart");
  }

  const limit = Math.min(MAX_CART_QUANTITY, product.stock);
  if (quantity > limit) {
    req.flash("error", `The limit for ${product.name} is ${limit}.`);
    return res.redirect("/cart");
  }

  item.qty = quantity;
  req.flash("success", "Your cart was updated.");
  res.redirect("/cart");
};

exports.remove = function remove(req, res) {
  req.session.cart = ensureCart(req).filter((item) => item.productId !== req.params.id);
  req.flash("success", "Item removed from your cart.");
  res.redirect("/cart");
};

exports.clear = function clear(req, res) {
  req.session.cart = [];
  req.flash("success", "Your cart is now empty.");
  res.redirect("/cart");
};
