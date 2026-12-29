const express = require("express");

const router = express.Router();


router.get("/", (req, res) => {

    res.render("index");

});


router.get("/products/:id", (req, res) => {

    res.render("product");

});


module.exports = router;