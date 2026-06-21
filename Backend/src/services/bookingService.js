const { db } = require('../database/db');
const { AppError } = require('../utils/response');
const serviceCategoryService = require('./serviceCategoryService');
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
    amount: row.amount,
    payment_status: row.payment_status,
    notes: row.notes,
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

  const result = db
    .prepare(
      `INSERT INTO bookings (
        customer_id, partner_id, service_category_id, scheduled_at,
        address, lat, lng, amount, notes, status, payment_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'unpaid')`
    )
    .run(
      customerId,
      partner_id || null,
      service_category_id,
      scheduled_at || null,
      address || null,
      lat ?? null,
      lng ?? null,
      amount ?? null,
      notes || null
    );

  const booking = getById(
    db.prepare('SELECT id FROM bookings WHERE rowid = ?').get(result.lastInsertRowid).id
  );

  // Fire-and-forget: trigger AI dispatch if location is provided
  if (lat != null && lng != null) {
    const aiProxy = require('./aiProxy');
    aiProxy.createDispatchJob(booking.id, customerId, lat, lng).catch((err) => {
      console.warn('[AI Dispatch] Failed to create dispatch job:', err.message);
    });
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

function acceptBooking(bookingId, partnerId) {
  const booking = getById(bookingId);

  if (booking.status !== 'pending') {
    throw new AppError('Only pending bookings can be accepted', 400, 'INVALID_STATUS');
  }

  if (booking.partner_id && booking.partner_id !== partnerId) {
    throw new AppError('Booking is assigned to another partner', 403, 'FORBIDDEN');
  }

  db.prepare(
    `UPDATE bookings SET partner_id = ?, status = 'accepted' WHERE id = ?`
  ).run(partnerId, bookingId);

  return getById(bookingId);
}

function rejectBooking(bookingId, partnerId) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (booking.status !== 'pending') {
    throw new AppError('Only pending bookings can be rejected', 400, 'INVALID_STATUS');
  }

  db.prepare(`UPDATE bookings SET status = 'cancelled' WHERE id = ?`).run(bookingId);

  return getById(bookingId);
}

function startBooking(bookingId, partnerId) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (booking.status !== 'accepted') {
    throw new AppError('Only accepted bookings can be started', 400, 'INVALID_STATUS');
  }

  db.prepare(`UPDATE bookings SET status = 'in_progress' WHERE id = ?`).run(bookingId);

  return getById(bookingId);
}

function completeBooking(bookingId, partnerId) {
  const booking = assertPartnerBooking(bookingId, partnerId);

  if (!['accepted', 'in_progress'].includes(booking.status)) {
    throw new AppError('Booking cannot be completed in current status', 400, 'INVALID_STATUS');
  }

  const complete = db.transaction(() => {
    db.prepare(`UPDATE bookings SET status = 'completed' WHERE id = ?`).run(bookingId);
    db.prepare(
      `UPDATE partners SET total_jobs = total_jobs + 1 WHERE id = ?`
    ).run(partnerId);
  });

  complete();

  return getById(bookingId);
}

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

  return getById(bookingId);
}

function updatePartnerLocation(partnerId, lat, lng) {
  db.prepare('UPDATE partners SET current_lat = ?, current_lng = ? WHERE id = ?').run(
    lat,
    lng,
    partnerId
  );
}

module.exports = {
  getById,
  createBooking,
  listByCustomer,
  listByPartner,
  listPendingForPartner,
  acceptBooking,
  rejectBooking,
  startBooking,
  completeBooking,
  cancelBooking,
  updatePartnerLocation,
};
