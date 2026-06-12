const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const { pickAllowedFields } = require('../utils/validators');
const { encrypt, decrypt, maskBankAccount } = require('../utils/encryption');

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
    WHERE is_active = 1 AND is_available = 1 AND is_verified = 1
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

function getDocuments(partnerId) {
  return db
    .prepare('SELECT * FROM partner_documents WHERE partner_id = ? ORDER BY created_at DESC')
    .all(partnerId);
}

function upsertDocument(partnerId, { document_type, file_url }) {
  const existing = db
    .prepare(
      'SELECT id FROM partner_documents WHERE partner_id = ? AND document_type = ?'
    )
    .get(partnerId, document_type);

  if (existing) {
    db.prepare(
      `UPDATE partner_documents
       SET file_url = ?, verification_status = 'pending', rejection_reason = NULL
       WHERE id = ?`
    ).run(file_url, existing.id);
    return db.prepare('SELECT * FROM partner_documents WHERE id = ?').get(existing.id);
  }

  const result = db
    .prepare(
      `INSERT INTO partner_documents (partner_id, document_type, file_url)
       VALUES (?, ?, ?)`
    )
    .run(partnerId, document_type, file_url);

  return db.prepare('SELECT * FROM partner_documents WHERE id = ?').get(result.lastInsertRowid);
}

module.exports = {
  getById,
  updateProfile,
  setAvailability,
  listAvailableByCategory,
  getDocuments,
  upsertDocument,
  formatPartner,
};
