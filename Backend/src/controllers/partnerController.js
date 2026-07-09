const partnerService = require('../services/partnerService');
const { sendSuccess } = require('../utils/response');
const { DOCUMENT_TYPES } = require('../utils/validators');
const { AppError } = require('../utils/response');
const cloudinary = require('../utils/cloudinary');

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

async function uploadDocument(req, res, next) {
  try {
    const { document_type } = req.body;
    
    if (!document_type || !DOCUMENT_TYPES.includes(document_type)) {
      throw new AppError(
        `document_type must be one of: ${DOCUMENT_TYPES.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }
    
    if (!req.file) {
      throw new AppError('File is required', 400, 'VALIDATION_ERROR');
    }

    const uploadPromise = new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'partner-documents' },
        (error, result) => {
          if (error) return reject(new AppError('Cloudinary upload failed', 500, 'UPLOAD_ERROR'));
          resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });

    const result = await uploadPromise;

    const doc = partnerService.upsertDocument(req.user.id, { 
      document_type, 
      file_url: result.secure_url,
      public_id: result.public_id 
    });

    if (doc.old_public_id) {
      // Delete old file from cloudinary asynchronously
      cloudinary.uploader.destroy(doc.old_public_id).catch(console.error);
      delete doc.old_public_id;
    }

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

function listByCategory(req, res, next) {
  try {
    const { categoryId } = req.params;
    const { lat, lng, radius, city } = req.query;

    // If customer location is provided, use nearby matching
    if (lat != null && lng != null) {
      const partners = partnerService.listNearbyByCategory(
        categoryId,
        parseFloat(lat),
        parseFloat(lng),
        radius ? parseFloat(radius) : 50,
        city || null
      );
      return sendSuccess(res, partners);
    }

    const partners = partnerService.listByCategoryId(categoryId);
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
  listByCategory,
};
