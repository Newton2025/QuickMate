const express = require('express');
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireCustomer, requirePartner } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/partner/:partnerId', reviewController.listPartnerReviews);

router.use(authMiddleware);

router.post('/', requireCustomer, reviewController.create);
router.get('/me', requirePartner, reviewController.listPartnerReviews);

module.exports = router;
