const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const { pickAllowedFields } = require('../utils/validators');
const { syncToTurso } = require('../database/turso');

const UPDATABLE_FIELDS = [
  'name',
  'email',
  'avatar',
  'default_address',
  'default_lat',
  'default_lng',
  'city',
  'state',
  'pincode',
];

function formatCustomer(row) {
  if (!row) return null;
  return {
    id: row.id,
    phone: row.phone,
    name: row.name,
    email: row.email,
    avatar: row.avatar,
    default_address: row.default_address,
    default_lat: row.default_lat,
    default_lng: row.default_lng,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function getById(id) {
  const row = db.prepare('SELECT * FROM customers WHERE id = ? AND is_active = 1').get(id);
  if (!row) {
    throw new AppError('Customer not found', 404, 'NOT_FOUND');
  }
  return formatCustomer(row);
}

function updateProfile(id, body) {
  const updates = pickAllowedFields(body, UPDATABLE_FIELDS);
  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields to update', 400, 'VALIDATION_ERROR');
  }

  const existing = db.prepare('SELECT id FROM customers WHERE id = ? AND is_active = 1').get(id);
  if (!existing) {
    throw new AppError('Customer not found', 404, 'NOT_FOUND');
  }

  const setClause = Object.keys(updates)
    .map((key) => `${key} = @${key}`)
    .join(', ');

  db.prepare(`UPDATE customers SET ${setClause} WHERE id = @id`).run({ ...updates, id });

  const updatedUser = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  syncToTurso('customers', updatedUser);

  return getById(id);
}

function updateLocation(id, lat, lng) {
  const existing = db.prepare('SELECT id FROM customers WHERE id = ? AND is_active = 1').get(id);
  if (!existing) {
    throw new AppError('Customer not found', 404, 'NOT_FOUND');
  }

  db.prepare('UPDATE customers SET default_lat = ?, default_lng = ? WHERE id = ?').run(lat, lng, id);
  return { lat, lng };
}

module.exports = { getById, updateProfile, updateLocation, formatCustomer };
