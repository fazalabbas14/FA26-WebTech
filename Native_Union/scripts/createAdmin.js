require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("../config/db");

const User = require("../models/User");


async function createAdmin() {

    try {

        if (
            !process.env.ADMIN_NAME ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD
        ) {

            throw new Error("Admin credentials missing from .env");

        }


        await connectDB();


        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();


        const existingUser = await User.findOne({ email });


        if (existingUser) {

            console.log("This email already has an account.");

            console.log("No existing account was modified.");

            return;

        }


        const admin = await User.create({

            name: process.env.ADMIN_NAME,

            email,

            password: process.env.ADMIN_PASSWORD,

            role: "admin"

        });


        console.log("Administrator created successfully!");

        console.log("Admin ID:", admin._id);


    } catch (error) {

        console.error("Admin creation failed:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}


createAdmin();