// Load environment variables first
require("dotenv").config();

// ================= IMPORT MODULES =================
let express = require('express');
let expressLayouts = require('express-ejs-layouts');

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

// ================= REGISTER ROUTES =================
app.use('/', routes);

// ================= 404 HANDLER =================
app.use((req,res)=>{
    res.status(404).send("Page Not Found",{
        pageTitle: "404 Not Found | Native Union",
    });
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