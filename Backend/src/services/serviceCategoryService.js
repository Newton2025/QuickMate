const { db } = require('../database/db');
const { AppError } = require('../utils/response');

function listActive() {
  return db
    .prepare('SELECT * FROM service_categories WHERE is_active = 1 ORDER BY name ASC')
    .all();
}

function getById(id) {
  const row = db
    .prepare('SELECT * FROM service_categories WHERE id = ? AND is_active = 1')
    .get(id);
  if (!row) {
    throw new AppError('Service category not found', 404, 'NOT_FOUND');
  }
  return row;
}

module.exports = { listActive, getById };
