const express = require('express');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.use(requireAdmin);

router.get('/stats', adminController.getStats);

router.get('/partners', adminController.listPartners);
router.get('/partners/:id', adminController.getPartnerDetails);
router.patch('/partners/:id/status', adminController.togglePartnerStatus);
router.patch('/partners/:partnerId/documents/:docId/status', adminController.updateDocumentStatus);

router.get('/customers', adminController.listCustomers);
router.get('/customers/:id', adminController.getCustomerDetails);
router.patch('/customers/:id/status', adminController.toggleCustomerStatus);

router.get('/bookings', adminController.listBookings);

module.exports = router;
