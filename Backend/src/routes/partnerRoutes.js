const express = require('express');
const partnerController = require('../controllers/partnerController');
const authMiddleware = require('../middleware/authMiddleware');
const { requirePartner } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/available', partnerController.listAvailable);

router.use(authMiddleware, requirePartner);

router.get('/me', partnerController.getMe);
router.put('/me', partnerController.updateMe);
router.patch('/me/availability', partnerController.updateAvailability);
router.get('/me/documents', partnerController.listDocuments);
router.post('/me/documents', partnerController.uploadDocument);

module.exports = router;
