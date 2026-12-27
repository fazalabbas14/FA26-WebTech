const express = require('express');
const router = express.Router();
const products = require('../data/sampleProduct');


// ================= ALL PRODUCTS =================
router.get("/", (req, res) => {

    res.render("pages/product-list", {
        pageTitle: "All Products | Native Union",
        bodyClass: "product-page",
        products: products

    });
});

router.get("/:slug",(req,res) => {
    const productSlug = req.params.slug;
    const product = products.find( item => item.slug === productSlug );

    if(!product){
        return res.status(404).send(`Product ${productSlug} not found.`)
    }

    res.render('../views/pages/products',{
        pageTitle: `${product.name} | Native Union`,
        bodyClass: 'product-page',
        product: product
    });

});

module.exports = router;