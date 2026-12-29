// Load environment variables first
require("dotenv").config();


// ================= IMPORT MODULES =================
let express = require('express');
let expressLayouts = require('express-ejs-layouts');

const session = require("express-session");

const { MongoStore } = require('connect-mongo')

// Import database connection
const connectDB = require("./config/db");

// Custom middleware
const requestLogger = require('./middleware/requestLogger');

// Main routes
const routes = require('./routes');

// ================= INITIALIZE EXPRESS =================
let app = express();

const PORT = process.env.PORT || 5000;

// ================= EJS CONFIGURATION =================
app.set('view engine','ejs');

// ================= LAYOUT CONFIGURATION =================
app.use(expressLayouts);

// ================= MIDDLEWARE =================
// Log incoming requests
app.use(requestLogger);

// Serve static files
app.use(express.static('public'));


// Parse form submissions
app.use(express.urlencoded({ extended: true }));

// Parse JSON request bodies
app.use(express.json());

// Production proxy configuration
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}


// Session configuration
app.use(session({

    name: "nativeunion.sid",

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({

        mongoUrl: process.env.MONGODB_URI,

        collectionName: "sessions",

        ttl: 14 * 24 * 60 * 60

    }),

    cookie: {

        httpOnly: true,

        secure: process.env.NODE_ENV === "production",

        sameSite: "lax",

        maxAge: 7 * 24 * 60 * 60 * 1000

    }

}));


// Make logged-in user available in every EJS page
app.use((req, res, next) => {

    res.locals.currentUser = req.session.user || null;
    
    const cart = req.session.cart || {};

    res.locals.cartCount = Object.values(cart).reduce(

        (total, quantity) => total + Number(quantity),

        0

    );

    next();
    
});

// ================= REGISTER ROUTES =================
app.use('/', routes);

// ================= 404 HANDLER =================
app.use((req,res)=>{
    res.status(404).send("Page Not Found",{
        pageTitle: "404 Not Found | Native Union",
    });
});

app.use((err, req, res, next) => {

    console.error(err.message);

    if (
        err.code === "LIMIT_FILE_SIZE" ||
        err.message === "Only JPG, PNG and WEBP images are allowed."
    ) {

        return res.status(400).send(err.message);

    }

    const status = err.status || 500;

    res.status(status).send(

        app.get("env") === "development"
            ? err.message
            : "Something went wrong."

    );

});




// Start server only after database connects
const startServer = async () => {

    try {

        await connectDB();

        app.listen(PORT, () => {

            console.log(
                `Server running at http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error("Server startup failed:", error);

        process.exit(1);

    }

};

startServer();