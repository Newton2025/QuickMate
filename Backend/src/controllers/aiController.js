/**
 * AI Controller — handles requests for AI-powered features.
 *
 * Each handler proxies to the AI microservice via aiProxy and wraps
 * responses in the standard { success, data } envelope.
 */

const aiProxy = require('../services/aiProxy');
const { sendSuccess } = require('../utils/response');

// ─── Health ───────────────────────────────────────────────────────────────────

async function health(req, res, next) {
  try {
    const data = await aiProxy.aiHealthCheck();
    sendSuccess(res, data);
  } catch (err) {
    sendSuccess(res, { status: 'unavailable', message: err.message });
  }
}

// ─── Location ─────────────────────────────────────────────────────────────────

async function updateLocation(req, res, next) {
  try {
    const { type, latitude, longitude, is_available } = req.body;
    const userId = req.user.id;

    let data;
    if (type === 'partner' || req.user.role === 'partner') {
      data = await aiProxy.updatePartnerLocation(userId, latitude, longitude, is_available);
    } else {
      data = await aiProxy.updateCustomerLocation(userId, latitude, longitude);
    }
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

async function getAvailablePartners(req, res, next) {
  try {
    const data = await aiProxy.getAvailablePartners();
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

// ─── Matching ─────────────────────────────────────────────────────────────────

async function findNearest(req, res, next) {
  try {
    const { latitude, longitude, max_radius_km, limit } = req.body;
    const data = await aiProxy.findNearestPartners(latitude, longitude, max_radius_km, limit);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

// ─── Dispatch ─────────────────────────────────────────────────────────────────

async function createDispatch(req, res, next) {
  try {
    const { booking_id, latitude, longitude } = req.body;
    const data = await aiProxy.createDispatchJob(booking_id, req.user.id, latitude, longitude);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

async function acceptDispatch(req, res, next) {
  try {
    const { job_id } = req.body;
    const data = await aiProxy.acceptDispatchJob(job_id, req.user.id);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

async function rejectDispatch(req, res, next) {
  try {
    const { job_id } = req.body;
    const data = await aiProxy.rejectDispatchJob(job_id, req.user.id);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

async function getDispatchJobs(req, res, next) {
  try {
    const data = await aiProxy.getAssignedJobs(req.user.id);
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

// ─── Route & ETA ──────────────────────────────────────────────────────────────

async function getRoute(req, res, next) {
  try {
    const { from_lat, from_lng, to_lat, to_lng } = req.query;
    const data = await aiProxy.getRoute(
      parseFloat(from_lat),
      parseFloat(from_lng),
      parseFloat(to_lat),
      parseFloat(to_lng)
    );
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

async function getEta(req, res, next) {
  try {
    const { from_lat, from_lng, to_lat, to_lng } = req.query;
    const data = await aiProxy.getEta(
      parseFloat(from_lat),
      parseFloat(from_lng),
      parseFloat(to_lat),
      parseFloat(to_lng)
    );
    sendSuccess(res, data);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  health,
  updateLocation,
  getAvailablePartners,
  findNearest,
  createDispatch,
  acceptDispatch,
  rejectDispatch,
  getDispatchJobs,
  getRoute,
  getEta,
};
