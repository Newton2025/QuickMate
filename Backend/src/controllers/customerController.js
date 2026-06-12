const customerService = require('../services/customerService');
const { sendSuccess } = require('../utils/response');

function getMe(req, res, next) {
  try {
    const profile = customerService.getById(req.user.id);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

function updateMe(req, res, next) {
  try {
    const profile = customerService.updateProfile(req.user.id, req.body);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe };
