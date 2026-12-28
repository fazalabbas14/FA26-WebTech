const productController = require("./productController");


// Homepage displays featured products
exports.getHomePage = productController.getFeaturedProducts;