const express = require("express");
const cartController = require("../controllers/cartController");

const router = express.Router();

router.get("/", cartController.show);
router.post("/add/:id", cartController.add);
router.post("/update/:id", cartController.update);
router.post("/remove/:id", cartController.remove);
router.post("/clear", cartController.clear);

module.exports = router;
