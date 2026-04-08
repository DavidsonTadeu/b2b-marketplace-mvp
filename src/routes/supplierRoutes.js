const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');

// Rota GET /api/supplier/dashboard
router.get('/dashboard', supplierController.getDashboard);

module.exports = router;