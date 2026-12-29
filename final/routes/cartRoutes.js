const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");

const router = express.Router();

const MAX_QTY = 5;

// Add to cart
router.post("/add/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      req.flash("error", "Invalid product.");
      return res.redirect("/");
    }

    const product = await Product.findById(id);

    if (!product) {
      req.flash("error", "Product not found.");
      return res.redirect("/");
    }

    const qty = Math.max(1, parseInt(req.body.qty, 10) || 1);

    if (product.stock < 1) {
      req.flash("error", "This product is out of stock.");
      return res.redirect(`/products/${id}`);
    }

    const cart = req.session.cart || [];
    const existing = cart.find(item => item.productId === id);

    const newQty = existing ? existing.qty + qty : qty;

    if (newQty > MAX_QTY || newQty > product.stock) {
      req.flash("error", `Maximum allowed quantity is ${Math.min(MAX_QTY, product.stock)}.`);
      return res.redirect(`/products/${id}`);
    }

    if (existing) {
      existing.qty = newQty;
    } else {
      cart.push({ productId: id, qty });
    }

    req.session.cart = cart;
    req.flash("success", `${product.name} added to your cart.`);

    res.redirect("/cart");
  } catch (error) {
    next(error);
  }
});

// Update quantity
router.post("/update/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const qty = parseInt(req.body.qty, 10);

    const cart = req.session.cart || [];
    const item = cart.find(item => item.productId === id);

    if (!item) {
      req.flash("error", "Cart item not found.");
      return res.redirect("/cart");
    }

    if (!Number.isInteger(qty) || qty <= 0) {
      req.session.cart = cart.filter(item => item.productId !== id);
      req.flash("success", "Item removed from cart.");
      return res.redirect("/cart");
    }

    const product = await Product.findById(id);

    if (!product) {
      req.session.cart = cart.filter(item => item.productId !== id);
      req.flash("error", "Deleted product removed from your cart.");
      return res.redirect("/cart");
    }

    if (qty > MAX_QTY || qty > product.stock) {
      req.flash("error", `Maximum available quantity is ${Math.min(MAX_QTY, product.stock)}.`);
      return res.redirect("/cart");
    }

    item.qty = qty;
    req.session.cart = cart;

    req.flash("success", "Cart updated successfully.");
    res.redirect("/cart");
  } catch (error) {
    next(error);
  }
});

// Remove one item
router.post("/remove/:id", (req, res) => {
  req.session.cart = (req.session.cart || []).filter(
    item => item.productId !== req.params.id
  );

  req.flash("success", "Item removed from cart.");
  res.redirect("/cart");
});

// Clear entire cart
router.post("/clear", (req, res) => {
  req.session.cart = [];
  req.flash("success", "Your cart has been cleared.");
  res.redirect("/cart");
});

// Display cart
router.get("/", async (req, res, next) => {
  try {
    const cart = req.session.cart || [];

    if (cart.length === 0) {
      return res.render("cart", {
        items: [],
        subtotal: 0,
        shipping: 0,
        grandTotal: 0,
        remaining: 2700
      });
    }

    const ids = cart.map(item => item.productId);

    // One MongoDB query for all cart products
    const products = await Product.find({
      _id: { $in: ids }
    });

    const productMap = new Map(
      products.map(product => [product._id.toString(), product])
    );

    // Remove products deleted from database
    const validCart = cart.filter(item =>
      productMap.has(item.productId)
    );

    if (validCart.length !== cart.length) {
      req.session.cart = validCart;
      req.flash("error", "Unavailable products were removed from your cart.");
    }

    const items = validCart.map(item => {
      const product = productMap.get(item.productId);

      return {
        product,
        qty: item.qty,
        lineTotal: product.price * item.qty
      };
    });

    const subtotal = items.reduce(
      (total, item) => total + item.lineTotal,
      0
    );

    const shipping = subtotal >= 2700 ? 0 : (subtotal > 0 ? 200 : 0);
    const grandTotal = subtotal + shipping;
    const remaining = Math.max(0, 2700 - subtotal);

    res.render("cart", {
      items,
      subtotal,
      shipping,
      grandTotal,
      remaining
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;