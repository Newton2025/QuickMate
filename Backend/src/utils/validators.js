const { AppError } = require('./response');

const VALID_ROLES = ['customer', 'partner', 'admin'];
const BOOKING_STATUSES = ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'];
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'];
const DOCUMENT_TYPES = ['aadhaar_front', 'aadhaar_back', 'pan_card', 'selfie'];

const EMAIL_REGEX = /^[^\s@]+@(gmail\.com|yahoo\.com|yahoo\.in|outlook\.com|hotmail\.com|live\.com|rediffmail\.com|icloud\.com|quickmate\.com)$/i;

function assertEmail(email) {
  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    throw new AppError('Please enter a valid email address from a supported provider (e.g., @gmail.com, @yahoo.com, @outlook.com)', 400, 'INVALID_EMAIL');
  }
  return email.trim().toLowerCase();
}

function assertPassword(password) {
  if (!password || typeof password !== 'string' || password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400, 'INVALID_PASSWORD');
  }
  return password;
}

function assertRole(role) {
  if (!role || !VALID_ROLES.includes(role)) {
    throw new AppError(`Role must be one of: ${VALID_ROLES.join(', ')}`, 400, 'INVALID_ROLE');
  }
  return role;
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
  assertEmail,
  assertPassword,
  assertRole,
  assertRating,
  pickAllowedFields,
  BOOKING_STATUSES,
  PAYMENT_STATUSES,
  DOCUMENT_TYPES,
};
