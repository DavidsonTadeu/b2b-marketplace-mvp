const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Rota para criar um novo pedido (POST /api/orders)
router.post('/', orderController.createOrder);

module.exports = router;