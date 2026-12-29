const express = require("express");

const router = express.Router();

const orderController = require("../controllers/orderController");

const { requireCustomer } = require("../middleware/authMiddleware");


// Checkout
router.get("/checkout", requireCustomer, orderController.getCheckout);

router.post("/checkout", requireCustomer, orderController.placeOrder);


// Customer orders
router.get("/orders", requireCustomer, orderController.getMyOrders);

router.get("/orders/:id", requireCustomer, orderController.getOrderDetails);


module.exports = router;