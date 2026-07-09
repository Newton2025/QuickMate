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

function updateLocation(req, res, next) {
  try {
    const { lat, lng } = req.body;
    if (lat == null || lng == null) {
      return res.status(400).json({ success: false, error: { message: 'lat and lng required', code: 'VALIDATION_ERROR' } });
    }
    const result = customerService.updateLocation(req.user.id, lat, lng);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateMe, updateLocation };
