const mongoose = require("mongoose");

const Product = require("../models/Product");

const { getCartDetails } = require("../utils/cartUtils");


// ================= DISPLAY CART =================

exports.getCart = async (req, res, next) => {

    try {

        const cart = await getCartDetails(req);

        const message = req.session.cartMessage || "";

        delete req.session.cartMessage;


        res.render("pages/cart", {

            pageTitle: "Shopping Cart | Native Union",

            bodyClass: "",

            pageScript: null,

            ...cart,

            message

        });

    } catch (error) {

        next(error);

    }

};


// ================= ADD TO CART =================

exports.addToCart = async (req, res, next) => {

    try {

        const productId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(productId)) {

            return res.status(404).send("Product Not Found");

        }


        const product = await Product.findOne({

            _id: productId,

            isActive: true

        });


        if (!product) {

            return res.status(404).send("Product Not Found");

        }


        const quantity = Number.parseInt(req.body.quantity || "1", 10);


        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {

            return res.status(400).send("Invalid quantity");

        }


        req.session.cart = req.session.cart || {};


        const currentQuantity = Number(
            req.session.cart[productId] || 0
        );


        if (currentQuantity + quantity > product.stock) {

            req.session.cartMessage = "Requested quantity exceeds available stock.";

            return res.redirect("/cart");

        }


        req.session.cart[productId] = currentQuantity + quantity;

        req.session.cartMessage = "Product added to your cart.";

        res.redirect("/cart");


    } catch (error) {

        next(error);

    }

};


// ================= UPDATE QUANTITY =================

exports.updateCart = async (req, res, next) => {

    try {

        const productId = req.params.id;

        const quantity = Number.parseInt(req.body.quantity, 10);


        if (!mongoose.Types.ObjectId.isValid(productId) ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 99) {

            return res.status(400).send("Invalid product or quantity");

        }


        const product = await Product.findOne({

            _id: productId,

            isActive: true

        });


        if (!product) {

            delete req.session.cart?.[productId];

            return res.redirect("/cart");

        }


        if (quantity > product.stock) {

            req.session.cartMessage = "Quantity exceeds available stock.";

            return res.redirect("/cart");

        }


        if (req.session.cart?.[productId]) {

            req.session.cart[productId] = quantity;

        }


        res.redirect("/cart");


    } catch (error) {

        next(error);

    }

};


// ================= REMOVE PRODUCT =================

exports.removeFromCart = (req, res) => {

    if (req.session.cart) {

        delete req.session.cart[req.params.id];

    }


    req.session.cartMessage = "Product removed from cart.";

    res.redirect("/cart");

};