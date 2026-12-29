const Category = require("../models/Category");

const categoryLinks = [
  { name: "Shoes", slug: "shoes" },
  { name: "Clothing", slug: "clothing" },
  { name: "Bags", slug: "bags" },
  { name: "Hoodies", slug: "hoodies" }
];

module.exports = async function viewLocals(req, res, next) {
  try {
    if (!Array.isArray(req.session.cart)) req.session.cart = [];

    res.locals.user = req.session.user || null;
    res.locals.cartCount = req.session.cart.reduce(
      (count, item) => count + Number(item.qty || 0),
      0
    );

    const success = req.flash("success");
    const error = req.flash("error");
    res.locals.flash = { success, error };
    res.locals.successMessages = success;
    res.locals.errorMessages = error;

    res.locals.categories = await Category.find().sort("name").lean();
    if (!res.locals.categories.length) res.locals.categories = categoryLinks;
    next();
  } catch (requestError) {
    next(requestError);
  }
};
