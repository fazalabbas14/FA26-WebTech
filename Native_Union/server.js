// ================= IMPORT MODULES =================
let express = require('express');
let expressLayouts = require('express-ejs-layouts');

// Custom middleware
const requestLogger = require('./middleware/requestLogger');

// Main routes
const routes = require('./routes');

// ================= INITIALIZE EXPRESS =================
let app = express();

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


// ================= START SERVER =================
app.listen(5000,()=>{
    console.log('Server is running at http://localhost:5000');
});