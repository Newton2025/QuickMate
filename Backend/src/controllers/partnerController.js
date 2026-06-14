const partnerService = require('../services/partnerService');
const { sendSuccess } = require('../utils/response');
const { DOCUMENT_TYPES } = require('../utils/validators');
const { AppError } = require('../utils/response');

function getMe(req, res, next) {
  try {
    const profile = partnerService.getById(req.user.id);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

function updateMe(req, res, next) {
  try {
    const profile = partnerService.updateProfile(req.user.id, req.body);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

function updateAvailability(req, res, next) {
  try {
    if (typeof req.body.is_available !== 'boolean') {
      throw new AppError('is_available must be a boolean', 400, 'VALIDATION_ERROR');
    }
    const profile = partnerService.setAvailability(req.user.id, req.body.is_available);
    sendSuccess(res, profile);
  } catch (err) {
    next(err);
  }
}

function listDocuments(req, res, next) {
  try {
    const docs = partnerService.getDocuments(req.user.id);
    sendSuccess(res, docs);
  } catch (err) {
    next(err);
  }
}

function uploadDocument(req, res, next) {
  try {
    const { document_type, file_url } = req.body;
    if (!document_type || !DOCUMENT_TYPES.includes(document_type)) {
      throw new AppError(
        `document_type must be one of: ${DOCUMENT_TYPES.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }
    if (!file_url) {
      throw new AppError('file_url is required', 400, 'VALIDATION_ERROR');
    }
    const doc = partnerService.upsertDocument(req.user.id, { document_type, file_url });
    sendSuccess(res, doc, 201);
  } catch (err) {
    next(err);
  }
}

function listAvailable(req, res, next) {
  try {
    const { categoryId, city } = req.query;
    const partners = partnerService.listAvailableByCategory(categoryId, city);
    sendSuccess(res, partners);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMe,
  updateMe,
  updateAvailability,
  listDocuments,
  uploadDocument,
  listAvailable,
};
