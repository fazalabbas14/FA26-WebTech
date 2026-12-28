const express = require("express");

const router = express.Router();

const productController = require("../controllers/productController");

// All products
router.get("/", productController.getAllProducts);

// Individual product
router.get("/:slug", productController.getProductBySlug);

module.exports = router;