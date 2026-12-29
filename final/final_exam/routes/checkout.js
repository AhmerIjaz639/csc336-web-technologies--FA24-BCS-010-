const express = require("express");
const checkoutController = require("../controllers/checkoutController");
const { ensureAuthenticated } = require("../middlewares/auth");

const router = express.Router();

router.get("/", ensureAuthenticated, checkoutController.show);
router.post("/", ensureAuthenticated, checkoutController.placeOrder);

module.exports = router;
