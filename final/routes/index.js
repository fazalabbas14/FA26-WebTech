const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

// Homepage: load all products from MongoDB
router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.render("index", { products, pageTitle: "Native Union" });
  } catch (error) {
    next(error);
  }
});

// Single product page
router.get("/products/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).render("404", {
        message: "Product Not Found"
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).render("404", {
        message: "Product Not Found"
      });
    }

    res.render("product", {
      product,
      pageTitle: product.name
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;