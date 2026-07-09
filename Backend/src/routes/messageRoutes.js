const express = require('express');
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/:bookingId', messageController.listMessages);
router.post('/:bookingId', messageController.sendMessage);

module.exports = router;
