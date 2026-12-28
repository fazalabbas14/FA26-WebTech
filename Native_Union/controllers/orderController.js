const mongoose = require("mongoose");

const Product = require("../models/Product");

const Order = require("../models/Order");

const { getCartDetails } = require("../utils/cartUtils");


const SHIPPING_FEE = Number(process.env.SHIPPING_FEE || 200);


// ================= CHECKOUT PAGE =================

exports.getCheckout = async (req, res, next) => {

    try {

        const cart = await getCartDetails(req);


        if (cart.items.length === 0) {

            return res.redirect("/cart");

        }


        res.render("pages/checkout", {

            pageTitle: "Checkout | Native Union",

            bodyClass: "",

            pageScript: null,

            ...cart,

            shippingFee: SHIPPING_FEE,

            totalAmount: cart.subtotal + SHIPPING_FEE,

            user: req.session.user,

            error: ""

        });


    } catch (error) {

        next(error);

    }

};


// ================= PLACE ORDER =================

exports.placeOrder = async (req, res, next) => {

    const dbSession = await mongoose.startSession();


    try {

        const cart = await getCartDetails(req);


        if (cart.items.length === 0) {

            return res.redirect("/cart");

        }


        const {

            fullName,

            phone,

            address,

            city,

            postalCode

        } = req.body;


        if (
            !fullName?.trim() ||
            !phone?.trim() ||
            !address?.trim() ||
            !city?.trim()
        ) {

            return res.status(400).send("Please complete all shipping fields.");

        }


        if (
            fullName.length > 100 ||
            phone.length > 30 ||
            address.length > 300 ||
            city.length > 100 ||
            (postalCode && postalCode.length > 20)
        ) {

            return res.status(400).send("Shipping information is too long.");

        }


        const shippingAddress = {

            fullName: fullName.trim(),

            phone: phone.trim(),

            address: address.trim(),

            city: city.trim(),

            postalCode: (postalCode || "").trim()

        };


        let createdOrderId;


        // Atomic transaction: stock and order succeed together
        await dbSession.withTransaction(async () => {

            const orderItems = [];

            let subtotal = 0;


            for (const item of cart.items) {

                const quantity = item.quantity;


                // Verify and reduce stock atomically
                const updatedProduct = await Product.findOneAndUpdate(

                    {

                        _id: item.product._id,

                        isActive: true,

                        stock: { $gte: quantity }

                    },

                    {

                        $inc: { stock: -quantity }

                    },

                    {

                        new: true,

                        session: dbSession

                    }

                );


                if (!updatedProduct) {

                    throw new Error(
                        `Insufficient stock for ${item.product.name}. Please update your cart.`
                    );

                }


                // Use fresh database price
                const lineTotal = updatedProduct.price * quantity;

                subtotal += lineTotal;


                orderItems.push({

                    product: updatedProduct._id,

                    name: updatedProduct.name,

                    image: updatedProduct.image,

                    price: updatedProduct.price,

                    quantity,

                    lineTotal

                });

            }


            const totalAmount = subtotal + SHIPPING_FEE;


            const createdOrders = await Order.create(

                [{

                    user: req.session.user.id,

                    items: orderItems,

                    shippingAddress,

                    subtotal,

                    shippingFee: SHIPPING_FEE,

                    totalAmount,

                    paymentMethod: "COD",

                    paymentStatus: "Pending",

                    orderStatus: "Processing"

                }],

                { session: dbSession }

            );


            createdOrderId = createdOrders[0]._id;

        });


        // Clear cart after successful transaction
        req.session.cart = {};

        req.session.cartMessage = "Your order has been placed successfully.";


        res.redirect(`/orders/${createdOrderId}`);


    } catch (error) {

        if (error.message.startsWith("Insufficient stock")) {

            req.session.cartMessage = error.message;

            return res.redirect("/cart");

        }


        next(error);


    } finally {

        await dbSession.endSession();

    }

};


// ================= CUSTOMER ORDER HISTORY =================

exports.getMyOrders = async (req, res, next) => {

    try {

        const orders = await Order.find({

            user: req.session.user.id

        })

        .sort({ createdAt: -1 })

        .lean();


        res.render("pages/orders", {

            pageTitle: "My Orders | Native Union",

            bodyClass: "",

            pageScript: null,

            orders

        });


    } catch (error) {

        next(error);

    }

};


// ================= SINGLE ORDER DETAILS =================

exports.getOrderDetails = async (req, res, next) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {

            return res.status(404).send("Order Not Found");

        }


        const order = await Order.findOne({

            _id: req.params.id,

            user: req.session.user.id

        }).lean();


        if (!order) {

            return res.status(404).send("Order Not Found");

        }


        res.render("pages/order-details", {

            pageTitle: "Order Details | Native Union",

            bodyClass: "",

            pageScript: null,

            order

        });


    } catch (error) {

        next(error);

    }

};