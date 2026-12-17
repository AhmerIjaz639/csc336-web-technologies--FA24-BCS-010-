const Order = require("../models/Order");

exports.orders = async function orders(req, res) {
  const orders = await Order.find({ user: req.session.user._id })
    .sort("-createdAt")
    .lean();
  res.render("account/orders", { title: "Your orders", orders });
};
