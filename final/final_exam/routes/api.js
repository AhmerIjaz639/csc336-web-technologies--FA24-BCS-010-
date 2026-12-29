const express = require("express");
const apiController = require("../controllers/apiController");
const { requireAdmin, requireUser } = require("../middlewares/apiAuth");
const upload = require("../middlewares/upload");

const router = express.Router();

router.post("/auth", apiController.login);
router.post("/auth/change-password", requireAdmin, apiController.changePassword);
router.post("/shop/register", apiController.register);
router.post("/shop/login", apiController.login);
router.get("/shop/me", requireUser, apiController.me);
router.get("/shop/orders", requireUser, apiController.customerOrders);
router.post("/shop/orders", requireUser, apiController.placeCustomerOrder);
router.get("/shop/home", apiController.shopHome);
router.get("/shop/products", apiController.shopProducts);
router.get("/shop/products/:id", apiController.shopProduct);

router.get("/products", apiController.listProducts);
router.post("/products", requireAdmin, upload.single("image"), apiController.createProduct);
router.put("/products/:id", requireAdmin, upload.single("image"), apiController.updateProduct);
router.delete("/products/:id", requireAdmin, apiController.deleteProduct);

router.get("/categories", apiController.listCategories);
router.post("/categories", requireAdmin, apiController.createCategory);
router.delete("/categories/:id", requireAdmin, apiController.deleteCategory);

router.get("/orders", requireAdmin, apiController.listOrders);
router.put("/orders/:id/status", requireAdmin, apiController.updateOrderStatus);

module.exports = router;
