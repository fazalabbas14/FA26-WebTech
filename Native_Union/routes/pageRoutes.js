const express = require('express');
const router = express.Router();
const products = require('../data/sampleProduct');

// Homepage
router.get('/',(req,res)=>{
    res.render(('../views/pages/homepage'),{
        pageTitle: "Tech Accessories Reimagined | Native Union",
        products : products
    });
});

module.exports = router;