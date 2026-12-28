const express = require("express");

const router = express.Router();

const orderController = require("../controllers/orderController");

const { requireAuth } = require("../middleware/authMiddleware");


// Checkout
router.get("/checkout", requireAuth, orderController.getCheckout);

router.post("/checkout", requireAuth, orderController.placeOrder);


// Customer orders
router.get("/orders", requireAuth, orderController.getMyOrders);

router.get("/orders/:id", requireAuth, orderController.getOrderDetails);


module.exports = router;