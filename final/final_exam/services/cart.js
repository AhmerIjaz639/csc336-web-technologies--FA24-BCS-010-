const Product = require("../models/Product");

const COOKIE_NAME = "nike_cart";
const MAX_ITEMS = 30;
const MAX_QUANTITY = 99;

function readCartCookie(req) {
  const rawCart = req.cookies[COOKIE_NAME];
  if (!rawCart) return [];

  try {
    const parsed = JSON.parse(rawCart);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.productId === "string" &&
          /^[a-f\d]{24}$/i.test(item.productId) &&
          Number.isInteger(Number(item.quantity)) &&
          Number(item.quantity) >= 1 &&
          Number(item.quantity) <= MAX_QUANTITY
      )
      .slice(0, MAX_ITEMS)
      .map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity)
      }));
  } catch (error) {
    console.warn("Ignoring malformed cart cookie:", error.message);
    return [];
  }
}

function writeCartCookie(res, cart) {
  res.cookie(COOKIE_NAME, JSON.stringify(cart), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24 * 7,
    path: "/"
  });
}

async function getCart(req) {
  const cookieItems = readCartCookie(req);
  if (cookieItems.length === 0) return { items: [], total: 0, count: 0 };

  const products = await Product.find({
    _id: { $in: cookieItems.map((item) => item.productId) }
  }).populate("category", "name slug").lean();
  const productById = new Map(products.map((product) => [String(product._id), product]));
  const items = cookieItems
    .map((cookieItem) => {
      const product = productById.get(cookieItem.productId);
      return product ? { product, quantity: cookieItem.quantity } : null;
    })
    .filter(Boolean);

  return {
    items,
    total: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    count: items.reduce((sum, item) => sum + item.quantity, 0)
  };
}

module.exports = {
  COOKIE_NAME,
  MAX_ITEMS,
  MAX_QUANTITY,
  getCart,
  readCartCookie,
  writeCartCookie
};
