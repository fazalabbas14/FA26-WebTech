const express = require("express");

const router = express.Router();
const pageRoutes = require("./pageRoutes");
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");


// Category routes
router.use("/categories", categoryRoutes);

// Product routes
router.use("/products", productRoutes);

// Homepage
router.use("/", pageRoutes);
router.use("/homepage", pageRoutes);

module.exports = router;