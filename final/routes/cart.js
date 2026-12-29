const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { Q, T, SHIPPING_FEE } = require("../config");

const router = express.Router();

const findProduct = (id) => (mongoose.isValidObjectId(id) ? Product.findById(id) : null);

// Redirect back to the page the form was sent from (same site only)
function goBack(req, res) {
    const referrer = req.get("Referrer");
    const url = referrer ? new URL(referrer, "http://localhost") : null;
    res.redirect(url ? "/" + url.pathname.replace(/^\/+/, "") + url.search : "/");
}

const removeItem = (req, id) => {
    req.session.cart = (req.session.cart || []).filter((item) => item.productId !== id);
};

const limitMessage = (product) =>
    product.stock < Q
        ? `Limit reached: only ${product.stock} of ${product.name} in stock`
        : `Limit reached: you can have at most ${Q} of ${product.name}`;

// Cart page
router.get("/", async (req, res) => {
    const cart = req.session.cart || [];
    const ids = cart.map((item) => item.productId);

    // One query for every product in the cart
    const products = await Product.find({ _id: { $in: ids } });
    const byId = new Map(products.map((p) => [p.id, p]));

    // Drop deleted / sold out products and lower quantities above the limit
    const updated = cart
        .filter((item) => byId.has(item.productId) && byId.get(item.productId).stock > 0)
        .map((item) => ({
            productId: item.productId,
            qty: Math.min(item.qty, Q, byId.get(item.productId).stock)
        }));

    if (updated.length < cart.length) {
        res.locals.flash.error.push("A product is no longer available and was removed from your cart");
    }
    if (updated.some((item) => item.qty < cart.find((c) => c.productId === item.productId).qty)) {
        res.locals.flash.error.push("Some quantities were lowered to match the available stock");
    }
    if (cart.length) req.session.cart = updated;

    const items = updated.map((item) => {
        const product = byId.get(item.productId);
        return { product, qty: item.qty, lineTotal: product.price * item.qty };
    });

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const shipping = items.length === 0 || subtotal >= T ? 0 : SHIPPING_FEE;

    res.locals.cartCount = items.reduce((sum, item) => sum + item.qty, 0);

    res.render("cart", {
        items,
        subtotal,
        shipping,
        total: subtotal + shipping,
        remaining: Math.max(0, T - subtotal),
        Q
    });
});

// Add to cart
router.post("/add/:id", async (req, res) => {
    const product = await findProduct(req.params.id);

    if (!product) {
        return res.status(404).render("404", { message: "Product not found" });
    }

    const qty = Number(req.body?.quantity ?? 1);

    if (product.stock < 1) {
        req.flash("error", `${product.name} is out of stock`);
    } else if (!Number.isInteger(qty) || qty < 1) {
        req.flash("error", "Please enter a valid quantity");
    } else {
        const cart = req.session.cart || [];
        const item = cart.find((i) => i.productId === product.id);
        const newQty = (item ? item.qty : 0) + qty;

        if (newQty > Math.min(Q, product.stock)) {
            req.flash("error", limitMessage(product));
        } else {
            if (item) item.qty = newQty;
            else cart.push({ productId: product.id, qty: newQty });

            req.session.cart = cart;
            req.flash("success", `${product.name} added to cart`);
        }
    }

    goBack(req, res); // post/redirect/get
});

// Update quantity
router.post("/update/:id", async (req, res) => {
    const { id } = req.params;
    const item = (req.session.cart || []).find((i) => i.productId === id);
    const raw = req.body?.quantity;
    const qty = Number(raw);

    if (!item) return res.redirect("/cart");

    if (!raw || !Number.isInteger(qty)) {
        req.flash("error", "Please enter a valid quantity");
    } else if (qty <= 0) {
        removeItem(req, id);
        req.flash("success", "Item removed from cart");
    } else {
        const product = await findProduct(id);

        if (!product) {
            removeItem(req, id);
            req.flash("error", "A product is no longer available and was removed from your cart");
        } else if (qty > Math.min(Q, product.stock)) {
            req.flash("error", limitMessage(product));
        } else {
            item.qty = qty;
            req.flash("success", "Cart updated");
        }
    }

    res.redirect("/cart");
});

// Remove one item
router.post("/remove/:id", (req, res) => {
    removeItem(req, req.params.id);
    req.flash("success", "Item removed from cart");
    res.redirect("/cart");
});

// Clear the whole cart
router.post("/clear", (req, res) => {
    req.session.cart = [];
    req.flash("success", "Cart cleared");
    res.redirect("/cart");
});

module.exports = router;
