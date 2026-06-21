const express = require('express');
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireCustomer, requirePartner } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', bookingController.listMine);
router.post('/', requireCustomer, bookingController.create);
router.patch('/partner/location', requirePartner, bookingController.updateLocation);

router.get('/:id', bookingController.getById);
router.patch('/:id/accept', requirePartner, bookingController.accept);
router.patch('/:id/reject', requirePartner, bookingController.reject);
router.patch('/:id/start', requirePartner, bookingController.start);
router.patch('/:id/complete', requirePartner, bookingController.complete);
router.patch('/:id/cancel', requireCustomer, bookingController.cancel);

module.exports = router;
