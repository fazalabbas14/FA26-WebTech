require("dotenv").config();

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");
const mongoose = require("mongoose");
const path = require("path");

const requestLogger = require("./middleware/requestLogger");
const viewLocals = require("./middleware/viewLocals");
const pageRoutes = require("./routes/index");
const cartRoutes = require("./routes/cart");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.MONGO_URI || !process.env.SESSION_SECRET) {
    console.error("Missing MONGO_URI or SESSION_SECRET. Copy .env.example to .env");
    process.exit(1);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(requestLogger);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000 // one hour
    }
}));
app.use(flash());
app.use(viewLocals); // must run before the routes

app.use("/", pageRoutes);
app.use("/cart", cartRoutes);

// Catch-all 404
app.use((req, res) => {
    res.status(404).render("404", { message: "Page not found" });
});

// Error handler (four parameters), registered last
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render("500");
});

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");
        app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
    } catch (error) {
        console.error("Failed to connect to MongoDB:", error.message);
        process.exit(1);
    }
}

startServer();
