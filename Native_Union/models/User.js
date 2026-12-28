const mongoose = require("mongoose");

const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({

    name: {

        type: String,

        required: true,

        trim: true

    },

    email: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true,

        match: [
            /^\S+@\S+\.\S+$/,
            "Please enter a valid email"
        ]

    },

    password: {

        type: String,

        required: true,

        minlength: 8,

        select: false

    },

    role: {

        type: String,

        enum: ["customer", "admin"],

        default: "customer"

    },

    phone: {

        type: String,

        default: ""

    },

    address: {

        type: String,

        default: ""

    }

}, {

    timestamps: true

});

// Hash password before saving
userSchema.pre("save", async function () {

    if (!this.isModified("password")) {

        return;

    }

    this.password = await bcrypt.hash(this.password, 12);

});

// Compare entered password with stored hash
userSchema.methods.comparePassword = async function (enteredPassword) {

    return bcrypt.compare(enteredPassword, this.password);

};

module.exports = mongoose.model("User", userSchema);