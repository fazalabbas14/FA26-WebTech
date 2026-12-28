const mongoose = require("mongoose");

const { Schema } = mongoose;

const productSchema = new Schema({

    name: {

        type: String,

        required: [true, "Product name is required"],

        trim: true

    },

    slug: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true

    },

    category: {

        type: Schema.Types.ObjectId,

        ref: "Category",

        required: true

    },

    price: {

        type: Number,

        required: true,

        min: [0, "Price cannot be negative"]

    },

    image: {

        type: String,

        required: true

    },

    imageAlt: {

        type: String,

        default: ""

    },

    summary: {

        type: String,

        default: ""

    },

    description: {

        type: [String],

        default: []

    },

    designMaterials: {

        type: String,

        default: ""

    },

    features: {

        type: [String],

        default: []

    },

    closingDescription: {

        type: String,

        default: ""

    },

    stock: {

        type: Number,

        required: true,

        default: 0,

        min: 0,

        validate: {

            validator: Number.isInteger,

            message: "Stock must be a whole number"

        }

    },

    isFeatured: {

        type: Boolean,

        default: false

    },

    isActive: {

        type: Boolean,

        default: true

    }

}, {

    timestamps: true

});

module.exports = mongoose.model("Product", productSchema);