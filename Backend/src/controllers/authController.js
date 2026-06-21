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

async function sendEmailOtp(req, res, next) {
  try {
    const result = await authService.sendEmailOtp(req.body.email, req.body.role);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

async function verifyEmailOtp(req, res, next) {
  try {
    const result = await authService.verifyEmailOtp(req.body.email, req.body.otp, req.body.role);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { sendOtp, verifyOtp, sendEmailOtp, verifyEmailOtp };
