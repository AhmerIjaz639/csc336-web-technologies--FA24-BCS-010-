const express = require("express");
const adminController = require("../controllers/adminController");
const { ensureAdmin } = require("../middlewares/auth");
const upload = require("../middlewares/upload");
const { verifyToken } = require("../middlewares/csrf");

const router = express.Router();

router.use(ensureAdmin);
router.get("/", adminController.dashboard);
router.get("/change-password", adminController.passwordPage);
router.post("/change-password", adminController.changePassword);
router.get("/products", adminController.products);
router.get("/products/new", adminController.newProduct);
router.post("/products", upload.single("image"), verifyToken, adminController.createProduct);
router.get("/products/:id/edit", adminController.editProduct);
router.post("/products/:id", upload.single("image"), verifyToken, adminController.updateProduct);
router.post("/products/:id/delete", adminController.deleteProduct);
router.get("/categories", adminController.categories);
router.post("/categories", adminController.createCategory);
router.post("/categories/:id/delete", adminController.deleteCategory);
router.get("/orders", adminController.orders);
router.get("/orders/:id", adminController.orderDetails);
router.post("/orders/:id/status", adminController.updateOrderStatus);

module.exports = router;
