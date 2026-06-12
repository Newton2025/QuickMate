const authService = require('../services/authService');
const { sendSuccess } = require('../utils/response');

async function sendOtp(req, res, next) {
  try {
    const result = await authService.sendOtp(req.body.phone, req.body.role);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const result = await authService.verifyOtp(req.body.phone, req.body.otp, req.body.role);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { sendOtp, verifyOtp };
