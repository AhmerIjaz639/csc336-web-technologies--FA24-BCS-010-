const express = require("express");
const accountController = require("../controllers/accountController");
const { ensureAuthenticated } = require("../middlewares/auth");

const router = express.Router();

router.get("/orders", ensureAuthenticated, accountController.orders);

module.exports = router;
