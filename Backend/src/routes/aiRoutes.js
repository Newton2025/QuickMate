/**
 * AI Routes — Express routes that proxy to the AI microservice.
 *
 * All routes require authentication except /health.
 */

const express = require('express');
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Public
router.get('/health', aiController.health);

// Protected — all remaining routes require auth
router.use(authMiddleware);

// Location
router.post('/location/update', aiController.updateLocation);
router.get('/location/partners/available', aiController.getAvailablePartners);

// Matching
router.post('/match/nearest', aiController.findNearest);

// Dispatch
router.post('/dispatch/create', aiController.createDispatch);
router.post('/dispatch/accept', aiController.acceptDispatch);
router.post('/dispatch/reject', aiController.rejectDispatch);
router.get('/dispatch/jobs', aiController.getDispatchJobs);

// Route & ETA
router.get('/route', aiController.getRoute);
router.get('/route/eta', aiController.getEta);

module.exports = router;
