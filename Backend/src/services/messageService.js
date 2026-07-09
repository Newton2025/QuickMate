const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const { emitToBooking } = require('../utils/socketManager');

function assertUserInBooking(bookingId, userId) {
  const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'NOT_FOUND');
  }
  if (booking.customer_id !== userId && booking.partner_id !== userId) {
    throw new AppError('You are not part of this booking', 403, 'FORBIDDEN');
  }
  return booking;
}

function listMessages(bookingId, userId) {
  assertUserInBooking(bookingId, userId);

  return db
    .prepare(
      `SELECT id, booking_id, sender_id, sender_role, body, created_at
       FROM messages
       WHERE booking_id = ?
       ORDER BY created_at ASC`
    )
    .all(bookingId);
}

function sendMessage(bookingId, senderId, senderRole, body) {
  const booking = assertUserInBooking(bookingId, senderId);

  if (!['accepted', 'in_progress'].includes(booking.status)) {
    throw new AppError('Chat is only available during active bookings', 400, 'CHAT_INACTIVE');
  }

  if (!body || typeof body !== 'string' || !body.trim()) {
    throw new AppError('Message body is required', 400, 'VALIDATION_ERROR');
  }

  const result = db
    .prepare(
      `INSERT INTO messages (booking_id, sender_id, sender_role, body) VALUES (?, ?, ?, ?)`
    )
    .run(bookingId, senderId, senderRole, body.trim());

  const message = db
    .prepare('SELECT * FROM messages WHERE rowid = ?')
    .get(result.lastInsertRowid);

  // Emit real-time chat event to both parties in the booking room
  emitToBooking(bookingId, 'chat:message', message);

  return message;
}

module.exports = { listMessages, sendMessage };
