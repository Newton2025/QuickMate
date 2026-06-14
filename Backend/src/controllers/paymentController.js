const paymentService = require('../services/paymentService');
const { sendSuccess } = require('../utils/response');

function process(req, res, next) {
  try {
    const result = paymentService.processPayment(req.user.id, req.body);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

function listTransactions(req, res, next) {
  try {
    if (req.user.role === 'customer') {
      const transactions = paymentService.listByCustomer(req.user.id);
      return sendSuccess(res, transactions);
    }

    const earnings = paymentService.listEarningsByPartner(req.user.id);
    sendSuccess(res, earnings);
  } catch (err) {
    next(err);
  }
}

module.exports = { process, listTransactions };
