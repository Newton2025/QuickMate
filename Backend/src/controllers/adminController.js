const adminService = require('../services/adminService');
const { sendSuccess } = require('../utils/response');

function getStats(req, res, next) {
  try {
    const stats = adminService.getPlatformStats();
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}

function listPartners(req, res, next) {
  try {
    const { q } = req.query;
    const partners = adminService.listPartners(q);
    sendSuccess(res, partners);
  } catch (err) {
    next(err);
  }
}

function getPartnerDetails(req, res, next) {
  try {
    const details = adminService.getPartnerDetails(req.params.id);
    sendSuccess(res, details);
  } catch (err) {
    next(err);
  }
}

function togglePartnerStatus(req, res, next) {
  try {
    const result = adminService.togglePartnerStatus(req.params.id, req.body);
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}

function listCustomers(req, res, next) {
  try {
    const { q } = req.query;
    const customers = adminService.listCustomers(q);
    sendSuccess(res, customers);
  } catch (err) {
    next(err);
  }
}

function toggleCustomerStatus(req, res, next) {
  try {
    adminService.toggleCustomerStatus(req.params.id, req.body);
    sendSuccess(res, { success: true });
  } catch (err) {
    next(err);
  }
}

function getCustomerDetails(req, res, next) {
  try {
    const details = adminService.getCustomerDetails(req.params.id);
    sendSuccess(res, details);
  } catch (err) {
    next(err);
  }
}

function updateDocumentStatus(req, res, next) {
  try {
    const { partnerId, docId } = req.params;
    const { status, rejectionReason } = req.body;
    
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      throw new require('../utils/response').AppError('Invalid status', 400, 'VALIDATION_ERROR');
    }

    const doc = adminService.updateDocumentStatus(partnerId, docId, status, rejectionReason);
    sendSuccess(res, doc);
  } catch (err) {
    next(err);
  }
}

function listBookings(req, res, next) {
  try {
    const { status } = req.query;
    const bookings = adminService.listAllBookings(status);
    sendSuccess(res, bookings);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  listPartners,
  getPartnerDetails,
  togglePartnerStatus,
  listCustomers,
  toggleCustomerStatus,
  getCustomerDetails,
  updateDocumentStatus,
  listBookings,
};
