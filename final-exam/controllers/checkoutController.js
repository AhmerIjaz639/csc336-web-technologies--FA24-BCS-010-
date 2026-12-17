const Order = require("../models/Order");
const { getCart, writeCartCookie } = require("../services/cart");

exports.show = async function show(req, res) {
  const cart = await getCart(req);
  if (cart.items.length === 0) {
    req.flash("error", "Add something to your bag before checking out.");
    return res.redirect("/cart");
  }
  res.render("checkout/index", { title: "Checkout", cart });
};

exports.placeOrder = async function placeOrder(req, res) {
  const cart = await getCart(req);
  if (cart.items.length === 0) {
    req.flash("error", "Your bag is empty.");
    return res.redirect("/cart");
  }

  const shippingInfo = {
    fullName: String(req.body.fullName || "").trim(),
    email: String(req.body.email || "").trim().toLowerCase(),
    phone: String(req.body.phone || "").trim(),
    address: String(req.body.address || "").trim()
  };
  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shippingInfo.email);
  const phoneDigits = shippingInfo.phone.replace(/\D/g, "");
  if (
    !shippingInfo.fullName ||
    !emailIsValid ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15 ||
    !shippingInfo.address
  ) {
    req.flash("error", "Enter a valid name, email, phone number, and delivery address.");
    return res.redirect("/checkout");
  }

  await Order.create({
    user: req.session.user._id,
    items: cart.items.map(({ product, quantity }) => ({
      product: product._id,
      name: product.name,
      image: product.image,
      quantity,
      price: product.price
    })),
    total: cart.total,
    shippingInfo
  });

  writeCartCookie(res, []);
  req.flash("success", "Order placed successfully. This demo does not charge a payment method.");
  res.redirect("/account/orders");
};
