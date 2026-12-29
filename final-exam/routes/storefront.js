const express = require("express");
const storeController = require("../controllers/storeController");

const router = express.Router();

router.get("/", storeController.home);
router.get("/products/:id", storeController.productById);
router.get("/shop", storeController.shop);
router.get("/shop/category/:slug", storeController.shop);
router.get("/product/:slug", storeController.product);

module.exports = router;
