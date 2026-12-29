const User = require("../models/User");


// Helpers for safely managing sessions
function regenerateSession(req) {

    return new Promise((resolve, reject) => {

        req.session.regenerate(error => {

            if (error) return reject(error);

            resolve();

        });

    });

}


function saveSession(req) {

    return new Promise((resolve, reject) => {

        req.session.save(error => {

            if (error) return reject(error);

            resolve();

        });

    });

}


// ================= REGISTER PAGE =================

exports.getRegister = (req, res) => {

    res.render("pages/register", {

        pageTitle: "Create Account | Native Union",

        bodyClass: "",

        pageScript: null,

        error: "",

        formData: {}

    });

};


// ================= REGISTER USER =================

exports.register = async (req, res, next) => {

    try {

        const name = typeof req.body.name === "string"
            ? req.body.name.trim()
            : "";

        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";


        const formData = { name, email };


        // Validation
        if (!name || !email || !password) {

            return res.status(400).render("pages/register", {

                pageTitle: "Create Account | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "All fields are required.",

                formData

            });

        }


        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            return res.status(400).render("pages/register", {

                pageTitle: "Create Account | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "Please enter a valid email address.",

                formData

            });

        }


        if (password.length < 8) {

            return res.status(400).render("pages/register", {

                pageTitle: "Create Account | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "Password must contain at least 8 characters.",

                formData

            });

        }


        // Check existing email
        const existingUser = await User.findOne({ email });

        if (existingUser) {

            return res.status(409).render("pages/register", {

                pageTitle: "Create Account | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "An account with this email already exists.",

                formData

            });

        }


        // Create customer account
        const user = await User.create({

            name,

            email,

            password

        });


        // Prevent session fixation
        await regenerateSession(req);


        // Save authenticated user information
        req.session.user = {

            id: user._id.toString(),

            name: user.name,

            email: user.email,

            role: user.role

        };


        await saveSession(req);


        res.redirect("/account");


    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).render("pages/register", {

                pageTitle: "Create Account | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "This email is already registered.",

                formData: {}

            });

        }

        next(error);

    }

};


// ================= LOGIN PAGE =================

exports.getLogin = (req, res) => {

    if (req.session.user?.role === "admin") {
        return res.redirect("/admin/dashboard");
    }

    if (req.session.user?.role === "customer") {
        return res.redirect("/account");
    }

    res.render("pages/login", {

        pageTitle: "Login | Native Union",

        bodyClass: "",

        pageScript: null,

        error: ""

    });

};


// ================= LOGIN USER =================

exports.login = async (req, res, next) => {

    try {

        const email = typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";

        const password = typeof req.body.password === "string"
            ? req.body.password
            : "";


        if (!email || !password) {

            return res.status(400).render("pages/login", {

                pageTitle: "Login | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "Email and password are required."

            });

        }


        // Retrieve password explicitly because select:false is set
        const user = await User.findOne({ email }).select("+password");


        if (!user || !(await user.comparePassword(password))) {

            return res.status(401).render("pages/login", {

                pageTitle: "Login | Native Union",

                bodyClass: "",

                pageScript: null,

                error: "Invalid email or password."

            });

        }


        // Regenerate session after login
        await regenerateSession(req);


        req.session.user = {

            id: user._id.toString(),

            name: user.name,

            email: user.email,

            role: user.role

        };


        await saveSession(req);


        res.redirect(user.role === "admin" ? "/admin/dashboard" : "/account");


    } catch (error) {

        next(error);

    }

};


// ================= LOGOUT =================

exports.logout = (req, res, next) => {

    req.session.destroy(error => {

        if (error) {

            return next(error);

        }

        res.clearCookie("nativeunion.sid", {

            path: "/",

            httpOnly: true,

            sameSite: "lax",

            secure: process.env.NODE_ENV === "production"

        });

        res.redirect("/");

    });

};


// ================= CUSTOMER ACCOUNT =================

exports.getAccount = (req, res) => {

    res.render("pages/account", {

        pageTitle: "My Account | Native Union",

        bodyClass: "",

        pageScript: null,

        user: req.session.user

    });

};