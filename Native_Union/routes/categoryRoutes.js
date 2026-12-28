const express = require("express");

const router = express.Router();

const productController = require("../controllers/productController");


// Display products belonging to a category
router.get("/:slug", productController.getProductsByCategory);


module.exports = router;