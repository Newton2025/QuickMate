const authService = require('../services/authService');
const { sendSuccess } = require('../utils/response');

async function signup(req, res, next) {
  try {
    const result = await authService.signup(req.body.email, req.body.password, req.body.role);
    sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body.email, req.body.password, req.body.role);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login };
