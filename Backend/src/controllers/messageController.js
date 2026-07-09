const messageService = require('../services/messageService');
const { sendSuccess } = require('../utils/response');

function listMessages(req, res, next) {
  try {
    const messages = messageService.listMessages(req.params.bookingId, req.user.id);
    sendSuccess(res, messages);
  } catch (err) {
    next(err);
  }
}

function sendMessage(req, res, next) {
  try {
    const { body } = req.body;
    const message = messageService.sendMessage(
      req.params.bookingId,
      req.user.id,
      req.user.role,
      body
    );
    sendSuccess(res, message, 201);
  } catch (err) {
    next(err);
  }
}

module.exports = { listMessages, sendMessage };
