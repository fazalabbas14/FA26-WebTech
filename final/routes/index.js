const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q } = require("../config");

const router = express.Router();

// Home page
router.get("/", async (req, res) => {
    const products = await Product.find();
    res.render("index", { products });
});

// Product page
router.get("/products/:id", async (req, res) => {
    const { id } = req.params;
    const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;

    if (!product) {
        return res.status(404).render("404", { message: "Product not found" });
    }

    res.render("product", { product, maxQty: Math.min(Q, product.stock) });
});

module.exports = router;
