const mongoose = require("mongoose");

const Product = require("../models/Product");


exports.getCartDetails = async (req) => {

    const cart = req.session.cart || {};

    const productIds = Object.keys(cart);


    if (productIds.length === 0) {

        return {
            items: [],
            subtotal: 0,
            itemCount: 0,
            canCheckout: false
        };

    }


    const validIds = productIds.filter(id =>
        mongoose.Types.ObjectId.isValid(id)
    );


    const products = await Product.find({

        _id: { $in: validIds },

        isActive: true

    }).lean();


    const items = products.map(product => {

        const quantity = Number(cart[product._id.toString()]);

        return {

            product,

            quantity,

            lineTotal: product.price * quantity

        };

    });


    const subtotal = items.reduce(

        (total, item) => total + item.lineTotal,

        0

    );


    const itemCount = items.reduce(

        (total, item) => total + item.quantity,

        0

    );


    return {

        items,

        subtotal,

        itemCount,

        canCheckout: items.length > 0 && items.every(
            item => item.product.stock > 0 &&
                item.quantity <= item.product.stock
        )

    };

};