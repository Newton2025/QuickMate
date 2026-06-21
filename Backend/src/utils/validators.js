const { AppError } = require('./response');

const E164_REGEX = /^\+[1-9]\d{6,14}$/;
const VALID_ROLES = ['customer', 'partner'];
const BOOKING_STATUSES = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'];
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'];
const DOCUMENT_TYPES = ['id_proof', 'certification', 'address_proof'];

function assertPhone(phone) {
  if (!phone || typeof phone !== 'string' || !E164_REGEX.test(phone.trim())) {
    throw new AppError('Phone must be in E.164 format (e.g. +919999999999)', 400, 'INVALID_PHONE');
  }
  return phone.trim();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function assertEmail(email) {
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    throw new AppError('Please enter a valid email address', 400, 'INVALID_EMAIL');
  }
  return email.trim().toLowerCase();
}

function assertRole(role) {
  if (!role || !VALID_ROLES.includes(role)) {
    throw new AppError('Role must be "customer" or "partner"', 400, 'INVALID_ROLE');
  }
  return role;
}

function assertOtp(otp) {
  if (!otp || typeof otp !== 'string' || !/^\d{4,8}$/.test(otp.trim())) {
    throw new AppError('OTP must be 4–8 digits', 400, 'INVALID_OTP');
  }
  return otp.trim();
}

function assertRating(rating) {
  const n = Number(rating);
  if (!Number.isInteger(n) || n < 1 || n > 5) {
    throw new AppError('Rating must be an integer between 1 and 5', 400, 'INVALID_RATING');
  }
  return n;
}

function pickAllowedFields(body, allowed) {
  const result = {};
  for (const key of allowed) {
    if (body[key] !== undefined) {
      result[key] = body[key];
    }
  }
  return result;
}

module.exports = {
  assertPhone,
  assertEmail,
  assertRole,
  assertOtp,
  assertRating,
  pickAllowedFields,
  BOOKING_STATUSES,
  PAYMENT_STATUSES,
  DOCUMENT_TYPES,
};
