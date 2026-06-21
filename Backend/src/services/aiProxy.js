/**
 * AI Service Proxy — HTTP client for the QuickMate AI microservice.
 *
 * All calls are fire-and-forget safe: if the AI service is unavailable,
 * errors are caught and logged without crashing the Node backend.
 */

const config = require('../config');

const AI_BASE = config.aiServiceUrl;

async function aiRequest(method, path, body = null) {
  const url = `${AI_BASE}${path}`;
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(url, options);

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const err = new Error(`AI service error ${res.status}: ${text}`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

// ─── Location ─────────────────────────────────────────────────────────────────

async function updatePartnerLocation(partnerId, latitude, longitude, isAvailable) {
  return aiRequest('POST', '/location/update-partner', {
    partner_id: partnerId,
    latitude,
    longitude,
    is_available: isAvailable ?? true,
  });
}

async function updateCustomerLocation(customerId, latitude, longitude) {
  return aiRequest('POST', '/location/update-customer', {
    customer_id: customerId,
    latitude,
    longitude,
  });
}

async function getPartnerLocation(partnerId) {
  return aiRequest('GET', `/location/partner/${partnerId}`);
}

async function getCustomerLocation(customerId) {
  return aiRequest('GET', `/location/customer/${customerId}`);
}

async function getAvailablePartners() {
  return aiRequest('GET', '/location/partners/available');
}

// ─── Matching ─────────────────────────────────────────────────────────────────

async function findNearestPartners(latitude, longitude, maxRadiusKm = 20, limit = 10) {
  return aiRequest('POST', '/match/find-nearest', {
    latitude,
    longitude,
    max_radius_km: maxRadiusKm,
    limit,
  });
}

// ─── Dispatch ─────────────────────────────────────────────────────────────────

async function createDispatchJob(bookingId, customerId, latitude, longitude) {
  return aiRequest('POST', '/dispatch/create-job', {
    booking_id: bookingId,
    customer_id: customerId,
    latitude,
    longitude,
  });
}

async function acceptDispatchJob(jobId, partnerId) {
  return aiRequest('POST', '/dispatch/accept-job', {
    job_id: jobId,
    partner_id: partnerId,
  });
}

async function rejectDispatchJob(jobId, partnerId) {
  return aiRequest('POST', '/dispatch/reject-job', {
    job_id: jobId,
    partner_id: partnerId,
  });
}

async function getAssignedJobs(partnerId) {
  return aiRequest('GET', `/dispatch/assigned-jobs/${partnerId}`);
}

// ─── Route & ETA ──────────────────────────────────────────────────────────────

async function getRoute(fromLat, fromLng, toLat, toLng) {
  const params = new URLSearchParams({
    from_lat: String(fromLat),
    from_lng: String(fromLng),
    to_lat: String(toLat),
    to_lng: String(toLng),
  });
  return aiRequest('GET', `/route?${params}`);
}

async function getEta(fromLat, fromLng, toLat, toLng) {
  const params = new URLSearchParams({
    from_lat: String(fromLat),
    from_lng: String(fromLng),
    to_lat: String(toLat),
    to_lng: String(toLng),
  });
  return aiRequest('GET', `/route/eta?${params}`);
}

// ─── Health ───────────────────────────────────────────────────────────────────

async function aiHealthCheck() {
  return aiRequest('GET', '/health');
}

module.exports = {
  updatePartnerLocation,
  updateCustomerLocation,
  getPartnerLocation,
  getCustomerLocation,
  getAvailablePartners,
  findNearestPartners,
  createDispatchJob,
  acceptDispatchJob,
  rejectDispatchJob,
  getAssignedJobs,
  getRoute,
  getEta,
  aiHealthCheck,
};
