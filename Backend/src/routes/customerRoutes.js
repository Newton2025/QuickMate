const express = require('express');
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireCustomer } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware, requireCustomer);

router.get('/me', customerController.getMe);
router.put('/me', customerController.updateMe);
router.patch('/me/location', customerController.updateLocation);

module.exports = router;
