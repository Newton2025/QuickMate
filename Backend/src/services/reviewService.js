const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const bookingService = require('./bookingService');

function formatReview(row) {
  return {
    id: row.id,
    booking_id: row.booking_id,
    customer_id: row.customer_id,
    partner_id: row.partner_id,
    rating: row.rating,
    comment: row.comment,
    created_at: row.created_at,
    customer_name: row.customer_name,
    partner_name: row.partner_name,
    category_name: row.category_name,
  };
}

function createReview(customerId, { booking_id, rating, comment }) {
  if (!booking_id) {
    throw new AppError('booking_id is required', 400, 'VALIDATION_ERROR');
  }

  const booking = bookingService.getById(booking_id);

  if (booking.customer_id !== customerId) {
    throw new AppError('You can only review your own bookings', 403, 'FORBIDDEN');
  }

  if (booking.status !== 'completed') {
    throw new AppError('Only completed bookings can be reviewed', 400, 'INVALID_STATUS');
  }

  if (!booking.partner_id) {
    throw new AppError('Booking has no assigned partner', 400, 'VALIDATION_ERROR');
  }

  const existing = db
    .prepare('SELECT id FROM reviews WHERE booking_id = ?')
    .get(booking_id);
  if (existing) {
    throw new AppError('This booking has already been reviewed', 409, 'ALREADY_REVIEWED');
  }

  const create = db.transaction(() => {
    const result = db
      .prepare(
        `INSERT INTO reviews (booking_id, customer_id, partner_id, rating, comment)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(booking_id, customerId, booking.partner_id, rating, comment || null);

    const stats = db
      .prepare(
        `SELECT AVG(rating) AS avg_rating, COUNT(*) AS count
         FROM reviews WHERE partner_id = ?`
      )
      .get(booking.partner_id);

    db.prepare(
      `UPDATE partners SET rating = ?, total_reviews = ? WHERE id = ?`
    ).run(stats.avg_rating, stats.count, booking.partner_id);

    return db.prepare('SELECT id FROM reviews WHERE rowid = ?').get(result.lastInsertRowid).id;
  });

  const reviewId = create();

  return getById(reviewId);
}

function getById(id) {
  const row = db
    .prepare(
      `SELECT r.*, c.name AS customer_name, p.name AS partner_name, sc.name AS category_name
       FROM reviews r
       LEFT JOIN customers c ON c.id = r.customer_id
       LEFT JOIN partners p ON p.id = r.partner_id
       LEFT JOIN bookings b ON b.id = r.booking_id
       LEFT JOIN service_categories sc ON sc.id = b.service_category_id
       WHERE r.id = ?`
    )
    .get(id);

  if (!row) {
    throw new AppError('Review not found', 404, 'NOT_FOUND');
  }

  return formatReview(row);
}

function listByPartner(partnerId) {
  return db
    .prepare(
      `SELECT r.*, c.name AS customer_name, p.name AS partner_name, sc.name AS category_name
       FROM reviews r
       LEFT JOIN customers c ON c.id = r.customer_id
       LEFT JOIN partners p ON p.id = r.partner_id
       LEFT JOIN bookings b ON b.id = r.booking_id
       LEFT JOIN service_categories sc ON sc.id = b.service_category_id
       WHERE r.partner_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(partnerId)
    .map(formatReview);
}

module.exports = { createReview, getById, listByPartner };
