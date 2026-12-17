const Product = require("../models/Product");
const { getCart, readCartCookie, writeCartCookie, MAX_ITEMS, MAX_QUANTITY } = require("../services/cart");

exports.show = async function show(req, res) {
  const cart = await getCart(req);
  res.render("cart/index", { title: "Your bag", cart });
};

exports.add = async function add(req, res) {
  const product = await Product.findById(req.params.id).lean();
  if (!product) {
    req.flash("error", "That product is no longer available.");
    return res.redirect("/shop");
  }

  const quantity = Number.parseInt(req.body.quantity, 10) || 1;
  if (quantity < 1 || quantity > MAX_QUANTITY) {
    req.flash("error", "Choose a quantity between 1 and 99.");
    return res.redirect(`/product/${product.slug}`);
  }

  const cart = readCartCookie(req);
  const existingItem = cart.find((item) => item.productId === String(product._id));
  if (existingItem) {
    existingItem.quantity = Math.min(existingItem.quantity + quantity, MAX_QUANTITY);
  } else if (cart.length < MAX_ITEMS) {
    cart.push({ productId: String(product._id), quantity });
  } else {
    req.flash("error", "Your bag has reached its item limit.");
    return res.redirect("/cart");
  }

  writeCartCookie(res, cart);
  req.flash("success", `${product.name} was added to your bag.`);
  res.redirect("/cart");
};

exports.update = function update(req, res) {
  const quantity = Number.parseInt(req.body.quantity, 10);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    req.flash("error", "Choose a quantity between 1 and 99.");
    return res.redirect("/cart");
  }
  const cart = readCartCookie(req);
  const item = cart.find((entry) => entry.productId === req.params.id);
  if (!item) {
    req.flash("error", "That item is not in your bag.");
    return res.redirect("/cart");
  }
  item.quantity = quantity;
  writeCartCookie(res, cart);
  req.flash("success", "Your bag was updated.");
  res.redirect("/cart");
};

exports.remove = function remove(req, res) {
  const cart = readCartCookie(req).filter((item) => item.productId !== req.params.id);
  writeCartCookie(res, cart);
  req.flash("success", "Item removed from your bag.");
  res.redirect("/cart");
};

exports.clear = function clear(req, res) {
  writeCartCookie(res, []);
  req.flash("success", "Your bag is now empty.");
  res.redirect("/cart");
};
