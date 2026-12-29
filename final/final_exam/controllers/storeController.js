const Category = require("../models/Category");
const Product = require("../models/Product");
const mongoose = require("mongoose");

const PAGE_SIZE = 12;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.home = async function home(req, res) {
  const featuredProducts = await Product.find().sort("-createdAt").lean();
  res.render("index", {
    title: "Nike Store | Move with confidence",
    featuredProducts,
    categories: res.locals.categories,
    layout: false
  });
};

exports.productById = async function productById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render("404", {
        title: "Product not found",
        errorMessage: "Product not found"
      });
    }

    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).render("404", {
        title: "Product not found",
        errorMessage: "Product not found"
      });
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(4).lean();

    return res.render("product", {
      title: `${product.name} | Nike Store`,
      product,
      relatedProducts,
      layout: false
    });
  } catch (error) {
    next(error);
  }
};

exports.shop = async function shop(req, res) {
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 80) : "";
  const requestedCategory = req.params.slug || req.query.category;
  const categorySlug = typeof requestedCategory === "string" ? requestedCategory : "";
  const sort = ["price-asc", "price-desc", "newest"].includes(req.query.sort)
    ? req.query.sort
    : "newest";
  const filter = {};

  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (categorySlug) {
    const categoryNames = {
      shoes: "Shoes",
      clothing: "Clothing",
      bags: "Bags",
      hoodies: "Hoodies"
    };
    const categoryName = categoryNames[categorySlug];
    if (!categoryName) {
      return res.status(404).render("404", {
        title: "Category not found",
        errorMessage: "That collection does not exist."
      });
    }
    filter.category = categoryName;
  }

  const sortOptions = {
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    newest: { createdAt: -1 }
  };
  const totalProducts = await Product.countDocuments(filter);
  const totalPages = Math.ceil(totalProducts / PAGE_SIZE);
  const currentPage = totalPages ? Math.min(page, totalPages) : 1;
  const products = await Product.find(filter)
    .sort(sortOptions[sort])
    .skip((currentPage - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();

  res.render("shop/index", {
    title: categorySlug ? "Shop the collection" : "Shop all products",
    products,
    categories: res.locals.categories,
    search,
    categorySlug,
    sort,
    currentPage,
    totalPages,
    totalProducts
  });
};

exports.product = async function product(req, res) {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate("category")
    .lean();
  if (!product) {
    return res.status(404).render("404", {
      title: "Product not found",
      errorMessage: "We could not find that product."
    });
  }

  const relatedProducts = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id }
  })
    .limit(4)
    .lean();
  res.render("shop/product", {
    title: `${product.name} | Nike Store`,
    product,
    relatedProducts
  });
};
