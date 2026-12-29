const express = require("express");

const router = express.Router();

const pageRoutes = require("./pageRoutes");
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");
const authRoutes = require("./authRoutes");
const cartRoutes = require("./cartRoutes");
const orderRoutes = require("./orderRoutes");
const adminRoutes = require("./adminRoutes");


router.use("/admin", adminRoutes);

router.use("/categories", categoryRoutes);

router.use("/products", productRoutes);

router.use("/cart", cartRoutes);

router.use("/", authRoutes);

router.use("/", orderRoutes);

router.use("/", pageRoutes);
router.use("/homepage", pageRoutes);


module.exports = router;