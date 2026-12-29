const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

const {
    requireAuth,
    requireCustomer,
    requireGuest
} = require("../middleware/authMiddleware");


// Registration
router.get("/register", requireGuest, authController.getRegister);

router.post("/register", requireGuest, authController.register);


// Login
router.get("/login", requireGuest, authController.getLogin);

router.post("/login", requireGuest, authController.login);


// Logout
router.post("/logout", requireAuth, authController.logout);


// Customer account
router.get("/account", requireCustomer, authController.getAccount);


module.exports = router;