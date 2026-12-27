const express = require('express');
const router = express.Router();

const pageRoutes = require('./pageRoutes');
const productRoutes = require('./productRoutes')

// Register routers
router.use('/', pageRoutes);
router.use('/homepage', pageRoutes);
router.use('/products', productRoutes);

module.exports = router;