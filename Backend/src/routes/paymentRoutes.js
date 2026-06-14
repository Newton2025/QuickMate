const express = require('express');
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/', paymentController.process);
router.get('/transactions', paymentController.listTransactions);

module.exports = router;
