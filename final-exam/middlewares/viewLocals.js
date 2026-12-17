const Category = require("../models/Category");
const { readCartCookie } = require("../services/cart");

module.exports = async function viewLocals(req, res, next) {
  try {
    res.locals.user = req.session.user || null;
    res.locals.cartCount = readCartCookie(req).reduce(
      (count, item) => count + item.quantity,
      0
    );
    res.locals.categories = [];
    res.locals.categories = await Category.find().sort("name").lean();
    next();
  } catch (error) {
    next(error);
  }
};
