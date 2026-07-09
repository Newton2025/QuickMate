const { db } = require('../database/db');
const { AppError } = require('../utils/response');

function getPlatformStats() {
  const totalCustomers = db.prepare('SELECT count(*) as count FROM customers').get().count;
  const totalPartners = db.prepare('SELECT count(*) as count FROM partners').get().count;
  
  const verifiedPartners = db.prepare('SELECT count(*) as count FROM partners WHERE is_verified = 1').get().count;
  
  const bookingsStatusCount = db.prepare(`
    SELECT status, count(*) as count 
    FROM bookings 
    GROUP BY status
  `).all();
  
  const totalRevenue = db.prepare(`
    SELECT sum(amount) as sum 
    FROM bookings 
    WHERE status = 'completed'
  `).get().sum || 0;

  return {
    totalCustomers,
    totalPartners,
    verifiedPartners,
    bookings: bookingsStatusCount.reduce((acc, curr) => {
      acc[curr.status] = curr.count;
      return acc;
    }, {}),
    totalRevenue,
  };
}

function listPartners(queryStr = '') {
  const q = `%${queryStr}%`;
  return db.prepare(`
    SELECT id, name, email, phone, is_verified, is_active, is_available, rating, total_jobs, created_at 
    FROM partners
    WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
    ORDER BY created_at DESC
  `).all(q, q, q);
}

function getPartnerDetails(id) {
  const partner = db.prepare('SELECT * FROM partners WHERE id = ?').get(id);
  if (!partner) throw new AppError('Partner not found', 404, 'NOT_FOUND');
  
  const documents = db.prepare('SELECT * FROM partner_documents WHERE partner_id = ?').all(id);
  const bookings = db.prepare('SELECT * FROM bookings WHERE partner_id = ? ORDER BY created_at DESC LIMIT 10').all(id);
  
  return { partner, documents, bookings };
}

function togglePartnerStatus(id, { is_active, is_verified }) {
  const updates = [];
  const params = [];
  
  if (is_active !== undefined) {
    updates.push('is_active = ?');
    params.push(is_active ? 1 : 0);
  }
  if (is_verified !== undefined) {
    updates.push('is_verified = ?');
    params.push(is_verified ? 1 : 0);
  }
  
  if (updates.length === 0) return getPartnerDetails(id);
  
  params.push(id);
  db.prepare(`UPDATE partners SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  
  return getPartnerDetails(id);
}

function listCustomers(queryStr = '') {
  const q = `%${queryStr}%`;
  return db.prepare(`
    SELECT id, name, email, phone, city, is_active, created_at
    FROM customers
    WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
    ORDER BY created_at DESC
  `).all(q, q, q);
}

function toggleCustomerStatus(id, { is_active }) {
  if (is_active === undefined) return;
  db.prepare('UPDATE customers SET is_active = ? WHERE id = ?').run(is_active ? 1 : 0, id);
}

function getCustomerDetails(id) {
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
  if (!customer) throw new AppError('Customer not found', 404, 'NOT_FOUND');
  
  const bookings = db.prepare('SELECT * FROM bookings WHERE customer_id = ? ORDER BY created_at DESC LIMIT 10').all(id);
  
  return { customer, bookings };
}

function updateDocumentStatus(partnerId, docId, status, rejectionReason = null) {
  const doc = db.prepare('SELECT * FROM partner_documents WHERE id = ? AND partner_id = ?').get(docId, partnerId);
  if (!doc) throw new AppError('Document not found', 404, 'NOT_FOUND');

  db.prepare(
    'UPDATE partner_documents SET verification_status = ?, rejection_reason = ?, updated_at = datetime("now") WHERE id = ?'
  ).run(status, rejectionReason, docId);

  return db.prepare('SELECT * FROM partner_documents WHERE id = ?').get(docId);
}

function listAllBookings(status) {
  let q = `
    SELECT b.*, 
      c.name as customer_name, c.email as customer_email,
      p.name as partner_name, p.email as partner_email,
      sc.name as category_name
    FROM bookings b
    LEFT JOIN customers c ON b.customer_id = c.id
    LEFT JOIN partners p ON b.partner_id = p.id
    LEFT JOIN service_categories sc ON b.service_category_id = sc.id
  `;
  const params = [];
  if (status && status !== 'all') {
    q += ' WHERE b.status = ?';
    params.push(status);
  }
  q += ' ORDER BY b.created_at DESC';
  
  return db.prepare(q).all(...params);
}

module.exports = {
  getPlatformStats,
  listPartners,
  getPartnerDetails,
  togglePartnerStatus,
  listCustomers,
  toggleCustomerStatus,
  getCustomerDetails,
  updateDocumentStatus,
  listAllBookings,
};
