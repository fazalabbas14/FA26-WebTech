const mongoose = require("mongoose");

const { Schema } = mongoose;


// Individual purchased product
const orderItemSchema = new Schema({

    product: {
        type: Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },

    name: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    lineTotal: {
        type: Number,
        required: true,
        min: 0
    }

}, { _id: false });


// Shipping information
const shippingSchema = new Schema({

    fullName: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    postalCode: {
        type: String,
        default: ""
    }

}, { _id: false });


// Main order schema
const orderSchema = new Schema({

    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    items: {
        type: [orderItemSchema],
        validate: {
            validator: items => items.length > 0,
            message: "An order must contain products"
        }
    },

    shippingAddress: {
        type: shippingSchema,
        required: true
    },

    subtotal: {
        type: Number,
        required: true
    },

    shippingFee: {
        type: Number,
        default: 0
    },

    totalAmount: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        enum: ["COD"],
        default: "COD"
    },

    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid"],
        default: "Pending"
    },

    orderStatus: {
        type: String,
        enum: ["Processing", "Shipped", "Delivered", "Cancelled"],
        default: "Processing"
    }

}, {

    timestamps: true

});


module.exports = mongoose.model("Order", orderSchema);