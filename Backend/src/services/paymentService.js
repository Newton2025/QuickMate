const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const bookingService = require('./bookingService');

function processPayment(customerId, { booking_id, method }) {
  if (!booking_id) {
    throw new AppError('booking_id is required', 400, 'VALIDATION_ERROR');
  }

  const booking = bookingService.getById(booking_id);

  if (booking.customer_id !== customerId) {
    throw new AppError('You can only pay for your own bookings', 403, 'FORBIDDEN');
  }

  if (booking.payment_status === 'paid') {
    throw new AppError('Booking is already paid', 409, 'ALREADY_PAID');
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Cannot pay for a cancelled booking', 400, 'INVALID_STATUS');
  }

  db.prepare(`UPDATE bookings SET payment_status = 'paid' WHERE id = ?`).run(booking_id);

  return {
    booking_id,
    amount: booking.amount,
    method: method || 'upi',
    payment_status: 'paid',
    paid_at: new Date().toISOString(),
    message: 'Payment processed successfully',
  };
}

function listByCustomer(customerId) {
  return db
    .prepare(
      `SELECT b.id AS booking_id, b.amount, b.payment_status, b.status,
              b.created_at, b.updated_at, sc.name AS service
       FROM bookings b
       LEFT JOIN service_categories sc ON sc.id = b.service_category_id
       WHERE b.customer_id = ? AND b.payment_status = 'paid'
       ORDER BY b.updated_at DESC`
    )
    .all(customerId);
}

function listEarningsByPartner(partnerId) {
  const rows = db
    .prepare(
      `SELECT b.id AS booking_id, b.amount, b.payment_status, b.status,
              b.updated_at AS date, sc.name AS title
       FROM bookings b
       LEFT JOIN service_categories sc ON sc.id = b.service_category_id
       WHERE b.partner_id = ? AND b.status = 'completed' AND b.payment_status = 'paid'
       ORDER BY b.updated_at DESC`
    )
    .all(partnerId);

  const total = rows.reduce((sum, r) => sum + (r.amount || 0), 0);

  return { transactions: rows, total_earnings: total };
}

module.exports = { processPayment, listByCustomer, listEarningsByPartner };
