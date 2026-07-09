const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const { pickAllowedFields } = require('../utils/validators');
const { encrypt, decrypt, maskBankAccount } = require('../utils/encryption');
const { syncToTurso } = require('../database/turso');

const UPDATABLE_FIELDS = [
  'name',
  'email',
  'avatar',
  'bio',
  'service_category',
  'skills',
  'experience_years',
  'city',
  'state',
  'pincode',
  'bank_account',
  'ifsc_code',
  'current_lat',
  'current_lng',
  'gender',
  'date_of_birth',
  'address',
  'service_radius',
  'service_charges',
  'languages',
];

function parseJsonArray(value) {
  if (!value) return [];
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
}

function formatPartner(row) {
  if (!row) return null;

  const partner = {
    id: row.id,
    phone: row.phone,
    name: row.name,
    email: row.email,
    avatar: row.avatar,
    bio: row.bio,
    service_category: row.service_category,
    skills: parseJsonArray(row.skills),
    languages: parseJsonArray(row.languages),
    experience_years: row.experience_years,
    gender: row.gender,
    date_of_birth: row.date_of_birth,
    address: row.address,
    service_radius: row.service_radius,
    service_charges: row.service_charges,
    is_available: Boolean(row.is_available),
    is_verified: Boolean(row.is_verified),
    is_active: Boolean(row.is_active),
    rating: row.rating,
    total_reviews: row.total_reviews,
    total_jobs: row.total_jobs,
    current_lat: row.current_lat,
    current_lng: row.current_lng,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    ifsc_code: row.ifsc_code,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };

  if (row.bank_account) {
    partner.bank_account = maskBankAccount(decrypt(row.bank_account));
  }

  return partner;
}

function getById(id) {
  const row = db.prepare('SELECT * FROM partners WHERE id = ? AND is_active = 1').get(id);
  if (!row) {
    throw new AppError('Partner not found', 404, 'NOT_FOUND');
  }
  return formatPartner(row);
}

function updateProfile(id, body) {
  const updates = pickAllowedFields(body, UPDATABLE_FIELDS);

  if (updates.skills !== undefined) {
    updates.skills = JSON.stringify(
      Array.isArray(updates.skills) ? updates.skills : []
    );
  }

  if (updates.languages !== undefined) {
    updates.languages = JSON.stringify(
      Array.isArray(updates.languages) ? updates.languages : []
    );
  }

  if (updates.bank_account !== undefined && updates.bank_account !== null) {
    updates.bank_account = encrypt(String(updates.bank_account));
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields to update', 400, 'VALIDATION_ERROR');
  }

  const existing = db.prepare('SELECT id FROM partners WHERE id = ? AND is_active = 1').get(id);
  if (!existing) {
    throw new AppError('Partner not found', 404, 'NOT_FOUND');
  }

  const setClause = Object.keys(updates)
    .map((key) => `${key} = @${key}`)
    .join(', ');

  db.prepare(`UPDATE partners SET ${setClause} WHERE id = @id`).run({ ...updates, id });

  const updatedPartner = db.prepare('SELECT * FROM partners WHERE id = ?').get(id);
  syncToTurso('partners', updatedPartner);

  return getById(id);
}

function setAvailability(id, isAvailable) {
  const existing = db.prepare('SELECT id FROM partners WHERE id = ? AND is_active = 1').get(id);
  if (!existing) {
    throw new AppError('Partner not found', 404, 'NOT_FOUND');
  }

  db.prepare('UPDATE partners SET is_available = ? WHERE id = ?').run(
    isAvailable ? 1 : 0,
    id
  );

  return getById(id);
}

function listAvailableByCategory(categoryId, city) {
  let query = `
    SELECT * FROM partners
    WHERE is_active = 1 AND is_available = 1
  `;
  const params = [];

  if (categoryId) {
    query += ' AND service_category = ?';
    params.push(categoryId);
  }
  if (city) {
    query += ' AND city = ?';
    params.push(city);
  }

  query += ' ORDER BY rating DESC, total_jobs DESC';

  return db.prepare(query).all(...params).map((row) => formatPartner(row));
}

// ─── P2 additions: category listing and nearby search ─────────────────────────

function listByCategoryId(categoryId) {
  const query = `
    SELECT * FROM partners
    WHERE is_active = 1 AND service_category = ?
    ORDER BY is_available DESC, rating DESC, total_jobs DESC
  `;
  return db.prepare(query).all(categoryId).map((row) => formatPartner(row));
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function listNearbyByCategory(categoryId, lat, lng, radiusKm = 50, customerCity = null) {
  let query = `
    SELECT * FROM partners
    WHERE is_active = 1 AND service_category = ?
  `;
  const params = [categoryId];
  query += ' ORDER BY is_available DESC, rating DESC, total_jobs DESC';

  const allPartners = db.prepare(query).all(...params).map((row) => formatPartner(row));

  // Normalise customer city for case-insensitive matching
  const normCity = customerCity ? customerCity.trim().toLowerCase() : null;

  // Compute distance from customer GPS and check city/state match
  const withDistance = allPartners.map((p) => {
    let distance_km = null;
    if (p.current_lat != null && p.current_lng != null) {
      distance_km = Math.round(haversineDistance(lat, lng, p.current_lat, p.current_lng) * 10) / 10;
    }

    // Partner matches by declared city or state
    const cityMatch = normCity
      ? (p.city && p.city.trim().toLowerCase() === normCity) ||
        (p.state && p.state.trim().toLowerCase() === normCity)
      : false;

    return { ...p, distance_km, cityMatch };
  });

  // Group 1: GPS-nearby partners (within radius)
  const gpsNearby = withDistance
    .filter((p) => p.distance_km != null && p.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km);

  // Group 2: City-matched partners not already in GPS-nearby
  const gpsNearbyIds = new Set(gpsNearby.map((p) => p.id));
  const cityMatched = withDistance
    .filter((p) => p.cityMatch && !gpsNearbyIds.has(p.id))
    .sort((a, b) => (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity));

  // Group 3: Partners with no location and no city match (fallback)
  const allIncludedIds = new Set([...gpsNearbyIds, ...cityMatched.map((p) => p.id)]);
  const rest = withDistance.filter((p) => !allIncludedIds.has(p.id) && p.distance_km == null);

  return [...gpsNearby, ...cityMatched, ...rest];
}

function getDocuments(partnerId) {
  return db
    .prepare('SELECT * FROM partner_documents WHERE partner_id = ? ORDER BY created_at DESC')
    .all(partnerId);
}

function upsertDocument(partnerId, { document_type, file_url, public_id }) {
  const existing = db
    .prepare(
      'SELECT id, public_id FROM partner_documents WHERE partner_id = ? AND document_type = ?'
    )
    .get(partnerId, document_type);

  if (existing) {
    db.prepare(
      `UPDATE partner_documents
       SET file_url = ?, public_id = ?, verification_status = 'pending', rejection_reason = NULL
       WHERE id = ?`
    ).run(file_url, public_id, existing.id);
    return { ...db.prepare('SELECT * FROM partner_documents WHERE id = ?').get(existing.id), old_public_id: existing.public_id };
  }

  const result = db
    .prepare(
      `INSERT INTO partner_documents (partner_id, document_type, file_url, public_id)
       VALUES (?, ?, ?, ?)`
    )
    .run(partnerId, document_type, file_url, public_id);

  return db.prepare('SELECT * FROM partner_documents WHERE id = ?').get(result.lastInsertRowid);
}

module.exports = {
  getById,
  updateProfile,
  setAvailability,
  listAvailableByCategory,
  listByCategoryId,
  listNearbyByCategory,
  getDocuments,
  upsertDocument,
  formatPartner,
};
