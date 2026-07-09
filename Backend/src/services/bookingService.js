const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const serviceCategoryService = require('./serviceCategoryService');
const { emitToUser, emitToRole, emitToBooking } = require('../utils/socketManager');

function formatBooking(row) {
  if (!row) return null;

  const booking = {
    id: row.id,
    customer_id: row.customer_id,
    partner_id: row.partner_id,
    service_category_id: row.service_category_id,
    status: row.status,
    scheduled_at: row.scheduled_at,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    user_lat: row.user_lat ?? null,
    user_lng: row.user_lng ?? null,
    partner_lat: row.partner_lat ?? null,
    partner_lng: row.partner_lng ?? null,
    partner_updated_at: row.partner_updated_at ?? null,
    amount: row.amount,
    payment_status: row.payment_status,
    notes: row.notes,
    start_otp: row.start_otp,
    complete_otp: row.complete_otp,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };

  if (row.category_name) {
    booking.category = {
      id: row.service_category_id,
      name: row.category_name,
      icon: row.category_icon,
    };
  }

  if (row.customer_name) {
    booking.customer = {
      id: row.customer_id,
      name: row.customer_name,
      phone: row.customer_phone,
    };
  }

  if (row.partner_name) {
    booking.partner = {
      id: row.partner_id,
      name: row.partner_name,
      phone: row.partner_phone,
      rating: row.partner_rating,
    };
  }

  return booking;
}

const BOOKING_SELECT = `
  SELECT b.*,
    sc.name AS category_name,
    sc.icon AS category_icon,
    c.name AS customer_name,
    c.phone AS customer_phone,
    p.name AS partner_name,
    p.phone AS partner_phone,
    p.rating AS partner_rating
  FROM bookings b
  LEFT JOIN service_categories sc ON sc.id = b.service_category_id
  LEFT JOIN customers c ON c.id = b.customer_id
  LEFT JOIN partners p ON p.id = b.partner_id
`;

function getById(id) {
  const row = db.prepare(`${BOOKING_SELECT} WHERE b.id = ?`).get(id);
  if (!row) {
    throw new AppError('Booking not found', 404, 'NOT_FOUND');
  }
  return formatBooking(row);
}

function createBooking(customerId, data) {
  const {
    service_category_id,
    partner_id,
    scheduled_at,
    address,
    lat,
    lng,
    user_lat,
    user_lng,
    amount,
    notes,
  } = data;

  if (!service_category_id) {
    throw new AppError('service_category_id is required', 400, 'VALIDATION_ERROR');
  }

  serviceCategoryService.getById(service_category_id);

  if (partner_id) {
    const partner = db
      .prepare('SELECT id FROM partners WHERE id = ? AND is_active = 1')
      .get(partner_id);
    if (!partner) {
      throw new AppError('Partner not found', 404, 'NOT_FOUND');
    }
  }

  const start_otp = Math.floor(1000 + Math.random() * 9000).toString();
  const complete_otp = Math.floor(1000 + Math.random() * 9000).toString();

  const result = db
    .prepare(
      `INSERT INTO bookings (
        customer_id, partner_id, service_category_id, scheduled_at,
        address, lat, lng, user_lat, user_lng, amount, notes, status, payment_status,
        start_otp, complete_otp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid', ?, ?)`
    )
    .run(
      customerId,
      partner_id || null,
      service_category_id,
      scheduled_at || null,
      address || null,
      lat ?? null,
      lng ?? null,
      user_lat ?? lat ?? null,
      user_lng ?? lng ?? null,
      amount ?? null,
      notes || null,
      start_otp,
      complete_otp
    );

  const booking = getById(
    db.prepare('SELECT id FROM bookings WHERE rowid = ?').get(result.lastInsertRowid).id
  );

  // Emit real-time event to all partners
  emitToRole('partner', 'job:new', booking);

  // If a specific partner was requested, also emit directly to them
  if (partner_id) {
    emitToUser(partner_id, 'job:new', booking);
  }

  return booking;
}

function listByCustomer(customerId, status) {
  let query = `${BOOKING_SELECT} WHERE b.customer_id = ?`;
  const params = [customerId];

  if (status) {
    query += ' AND b.status = ?';
    params.push(status);
  }

  query += ' ORDER BY b.created_at DESC';

  return db.prepare(query).all(...params).map(formatBooking);
}

function listByPartner(partnerId, status) {
  let query = `${BOOKING_SELECT} WHERE b.partner_id = ?`;
  const params = [partnerId];

  if (status) {
    query += ' AND b.status = ?';
    params.push(status);
  }

  query += ' ORDER BY b.created_at DESC';

  return db.prepare(query).all(...params).map(formatBooking);
}

function listPendingForPartner(partnerId) {
  return db
    .prepare(
      `${BOOKING_SELECT}
       WHERE b.status = 'pending'
         AND (b.partner_id = ? OR b.partner_id IS NULL)
       ORDER BY b.created_at ASC`
    )
    .all(partnerId)
    .map(formatBooking);
}

function assertPartnerBooking(bookingId, partnerId) {
  const booking = getById(bookingId);
  if (booking.partner_id && booking.partner_id !== partnerId) {
    throw new AppError('Booking is assigned to another partner', 403, 'FORBIDDEN');
  }
  return booking;
}

function acceptBooking(bookingId, partnerId, partnerLat, partnerLng) {
  const booking = getById(bookingId);

  if (booking.status !== 'pending') {
    throw new AppError('Only pending bookings can be accepted', 400, 'INVALID_STATUS');
  }

  if (booking.partner_id && booking.partner_id !== partnerId) {
    throw new AppError('Booking is assigned to another partner', 403, 'FORBIDDEN');
  }

  const updateFields = [`partner_id = ?`, `status = 'accepted'`];
  const params = [partnerId];

  if (partnerLat != null && partnerLng != null) {
    updateFields.push('partner_lat = ?', 'partner_lng = ?', `partner_updated_at = datetime('now')`);
    params.push(partnerLat, partnerLng);
  }

  params.push(bookingId);
  db.prepare(`UPDATE bookings SET ${updateFields.join(', ')} WHERE id = ?`).run(...params);

  const updated = getById(bookingId);

  // Emit status update to customer
  emitToUser(updated.customer_id, 'job:status', updated);
  emitToBooking(bookingId, 'job:status', updated);

  return updated;
}

function rejectBooking(bookingId, partnerId) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (booking.status !== 'pending') {
    throw new AppError('Only pending bookings can be rejected', 400, 'INVALID_STATUS');
  }

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(bookingId);

  return getById(bookingId);
}

function navigateBooking(bookingId, partnerId) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (booking.status !== 'accepted') {
    throw new AppError('Only accepted bookings can be navigated', 400, 'INVALID_STATUS');
  }

  db.prepare(`UPDATE bookings SET status = 'on_the_way' WHERE id = ?`).run(bookingId);

  const updated = getById(bookingId);
  emitToUser(updated.customer_id, 'job:status', updated);
  emitToBooking(bookingId, 'job:status', updated);

  return updated;
}

function startBooking(bookingId, partnerId, otp) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (booking.status !== 'on_the_way') {
    throw new AppError('Booking must be on_the_way to be started', 400, 'INVALID_STATUS');
  }

  if (booking.start_otp && booking.start_otp !== otp) {
    throw new AppError('Invalid OTP', 400, 'INVALID_OTP');
  }

  db.prepare(`UPDATE bookings SET status = 'in_progress' WHERE id = ?`).run(bookingId);

  const updated = getById(bookingId);
  emitToUser(updated.customer_id, 'job:status', updated);
  emitToBooking(bookingId, 'job:status', updated);

  return updated;
}

function completeBooking(bookingId, partnerId, otp) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (!['accepted', 'in_progress'].includes(booking.status)) {
    throw new AppError('Booking cannot be completed in current status', 400, 'INVALID_STATUS');
  }

  if (booking.complete_otp && booking.complete_otp !== otp) {
    throw new AppError('Invalid OTP', 400, 'INVALID_OTP');
  }

  const complete = db.transaction(() => {
    db.prepare(`UPDATE bookings SET status = 'completed' WHERE id = ?`).run(bookingId);
    db.prepare(
      `UPDATE partners SET total_jobs = total_jobs + 1 WHERE id = ?`
    ).run(partnerId);
  });

  complete();

  const updated = getById(bookingId);
  emitToUser(updated.customer_id, 'job:status', updated);
  emitToBooking(bookingId, 'job:status', updated);

  return updated;
}

// ─── Cancel Booking (from P1) ─────────────────────────────────────────────────

function cancelBooking(bookingId, customerId) {
  const booking = getById(bookingId);

  if (booking.customer_id !== customerId) {
    throw new AppError('You can only cancel your own bookings', 403, 'FORBIDDEN');
  }

  if (!['pending', 'accepted'].includes(booking.status)) {
    throw new AppError(
      'Booking cannot be cancelled — it is already ' + booking.status,
      400,
      'INVALID_STATUS'
    );
  }

  db.prepare(`UPDATE bookings SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(bookingId);

  const updated = getById(bookingId);

  // Emit cancellation to partner if assigned
  if (updated.partner_id) {
    emitToUser(updated.partner_id, 'job:status', updated);
  }
  emitToBooking(bookingId, 'job:status', updated);

  return updated;
}

function updatePartnerLocation(partnerId, lat, lng) {
  db.prepare('UPDATE partners SET current_lat = ?, current_lng = ? WHERE id = ?').run(
    lat,
    lng,
    partnerId
  );
}

// ─── Live Tracking Functions (from P2) ───────────────────────────────────────

/**
 * Haversine distance between two GPS points in meters.
 */
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000; // Earth radius in meters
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

/**
 * Update partner location for a booking. Writes to location_updates table,
 * updates the denormalized booking columns, and cleans old location rows (> 60s).
 * Returns { booking, autoDelivered }.
 */
function updateBookingLocation(bookingId, partnerId, lat, lng) {
  const booking = getById(bookingId);

  if (!['accepted', 'in_progress'].includes(booking.status)) {
    throw new AppError('Cannot update location for this booking status', 400, 'INVALID_STATUS');
  }

  if (booking.partner_id && booking.partner_id !== partnerId) {
    throw new AppError('Booking is assigned to another partner', 403, 'FORBIDDEN');
  }

  const doUpdate = db.transaction(() => {
    // Insert into location_updates
    db.prepare(
      `INSERT INTO location_updates (booking_id, partner_id, lat, lng) VALUES (?, ?, ?, ?)`
    ).run(bookingId, partnerId, lat, lng);

    // Update denormalized fields on bookings
    db.prepare(
      `UPDATE bookings SET partner_lat = ?, partner_lng = ?, partner_updated_at = datetime('now') WHERE id = ?`
    ).run(lat, lng, bookingId);

    // Clean old location rows (> 60 seconds) for this booking
    db.prepare(
      `DELETE FROM location_updates WHERE booking_id = ? AND created_at < datetime('now', '-60 seconds')`
    ).run(bookingId);
  });

  doUpdate();

  // Check auto-delivery (within 25 meters)
  let autoDelivered = false;
  if (booking.user_lat != null && booking.user_lng != null) {
    const dist = haversineDistance(booking.user_lat, booking.user_lng, lat, lng);
    if (dist < 25) {
      const completeDelivery = db.transaction(() => {
        db.prepare(`UPDATE bookings SET status = 'completed' WHERE id = ?`).run(bookingId);
        db.prepare(`UPDATE partners SET total_jobs = total_jobs + 1 WHERE id = ?`).run(partnerId);
      });
      completeDelivery();
      autoDelivered = true;
    }
  }

  return { booking: getById(bookingId), autoDelivered };
}

/**
 * Lightweight live data for polling — just status + coordinates.
 */
function getBookingLive(bookingId) {
  const row = db.prepare(
    `SELECT id, status, user_lat, user_lng, partner_lat, partner_lng, partner_updated_at,
            partner_id, customer_id, start_otp, complete_otp
     FROM bookings WHERE id = ?`
  ).get(bookingId);

  if (!row) {
    throw new AppError('Booking not found', 404, 'NOT_FOUND');
  }

  return {
    id: row.id,
    status: row.status,
    user_lat: row.user_lat ?? null,
    user_lng: row.user_lng ?? null,
    partner_lat: row.partner_lat ?? null,
    partner_lng: row.partner_lng ?? null,
    partner_updated_at: row.partner_updated_at ?? null,
    partner_id: row.partner_id ?? null,
    customer_id: row.customer_id,
    start_otp: row.start_otp,
    complete_otp: row.complete_otp,
  };
}

module.exports = {
  getById,
  createBooking,
  listByCustomer,
  listByPartner,
  listPendingForPartner,
  acceptBooking,
  rejectBooking,
  navigateBooking,
  startBooking,
  completeBooking,
  cancelBooking,
  updatePartnerLocation,
  updateBookingLocation,
  getBookingLive,
  haversineDistance,
};
