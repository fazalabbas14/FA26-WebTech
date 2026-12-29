require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const flash = require("connect-flash");
const path = require("path");

const requestLogger = require("./middleware/requestLogger");
const cartMiddleware = require("./middleware/cartMiddleware");

const indexRoutes = require("./routes/index");
const cartRoutes = require("./routes/cartRoutes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

// Custom request logger
app.use(requestLogger);

// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 1000
    }
  })
);

// Flash messages
app.use(flash());

// Cart count and flash messages available in all EJS views
app.use(cartMiddleware);

// Routes
app.use("/", indexRoutes);
app.use("/cart", cartRoutes);

// Cart page route will be added in the next section.

// Catch-all 404
app.use((req, res) => {
  res.status(404).render("404", {
    message: "404 - Page Not Found"
  });
});

// Error handling middleware: must have four parameters
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).render("500");
});

// Connect to MongoDB, then start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch(error => {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  });