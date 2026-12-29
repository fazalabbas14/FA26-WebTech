const express = require("express");

const router = express.Router();

const adminController = require("../controllers/adminController");

const upload = require("../middleware/uploadMiddleware");

const { requireAdmin } = require("../middleware/authMiddleware");

// ================= LEGACY ADMIN LOGIN =================

router.get("/login", (req, res) => res.redirect("/login"));

router.post("/login", (req, res) => res.redirect("/login"));

// Protect all remaining routes
router.use(requireAdmin);

// ================= DASHBOARD =================

router.get("/dashboard", adminController.getDashboard);

// ================= PRODUCTS =================

router.get("/products", adminController.getProducts);

router.get("/products/new", adminController.getNewProduct);

router.post(
    "/products",
    upload.single("image"),
    adminController.createProduct
);

router.get(
    "/products/:id/edit",
    adminController.getEditProduct
);

router.post(
    "/products/:id/update",
    upload.single("image"),
    adminController.updateProduct
);

router.post(
    "/products/:id/delete",
    adminController.deleteProduct
);

// ================= CATEGORIES =================

router.get("/categories", adminController.getCategories);

router.get("/categories/new", adminController.getCategoryForm);

router.post("/categories", adminController.createCategory);

router.get(
    "/categories/:id/edit",
    adminController.getCategoryForm
);

router.post(
    "/categories/:id/update",
    adminController.updateCategory
);

router.post(
    "/categories/:id/delete",
    adminController.deleteCategory
);

// ================= ORDERS =================

router.get("/orders", adminController.getOrders);

router.get(
    "/orders/:id",
    adminController.getAdminOrderDetails
);

router.post(
    "/orders/:id/status",
    adminController.updateOrderStatus
);

// ================= CUSTOMERS =================

router.get("/customers", adminController.getCustomers);

module.exports = router;