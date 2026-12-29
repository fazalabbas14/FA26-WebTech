require("dotenv").config();

const express = require("express");

const path = require("path");

const routes = require("./routes");


const app = express();

const PORT = process.env.PORT || 3000;


app.set("view engine", "ejs");

app.set("views", path.join(__dirname, "views"));


app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({ extended: true }));

app.use(express.json());


app.use("/", routes);


app.use((req, res) => {

    res.status(404).send("404 - Page Not Found");

});


app.use((err, req, res, next) => {

    console.error(err);

    res.status(500).send("Something went wrong.");

});


app.listen(PORT, () => {

    console.log(`Server running at http://localhost:${PORT}`);

});