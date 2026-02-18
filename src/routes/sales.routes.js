const express = require('express');
const router = express.Router();
const salesController = require('../controllers/sales.controller');

router.get('/new', salesController.getNewSaleForm);
router.post('/new', salesController.createSale);
router.get('/list', salesController.getSalesList);
router.get('/receipt/:id', salesController.getReceipt);

module.exports = router;