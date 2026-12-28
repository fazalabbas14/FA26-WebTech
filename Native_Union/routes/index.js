const express = require("express");

const router = express.Router();

const pageRoutes = require("./pageRoutes");

const productRoutes = require("./productRoutes");

const categoryRoutes = require("./categoryRoutes");

const authRoutes = require("./authRoutes");


router.use("/categories", categoryRoutes);

router.use("/products", productRoutes);

router.use("/", authRoutes);

router.use("/", pageRoutes);

router.use("/homepage", pageRoutes);

module.exports = router;