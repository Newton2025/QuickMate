const bcrypt = require('bcryptjs');
const config = require('../config');
const { db } = require('../database/db');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../utils/response');
const { assertEmail, assertPassword, assertRole } = require('../utils/validators');
const { syncToTurso } = require('../database/turso');

const SALT_ROUNDS = 10;

// ─── User lookup helpers ────────────────────────────────────────────────────

function findUserByEmail(role, email) {
  const table = role === 'admin' ? 'admins' : role === 'customer' ? 'customers' : 'partners';
  return db.prepare(`SELECT * FROM ${table} WHERE email = ? AND is_active = 1`).get(email);
}

function createUser(role, email, hashedPassword) {
  const table = role === 'admin' ? 'admins' : role === 'customer' ? 'customers' : 'partners';
  const result = db.prepare(`INSERT INTO ${table} (email, password) VALUES (?, ?)`).run(email, hashedPassword);
  return db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(result.lastInsertRowid);
}

function formatUser(user, role) {
  const base = {
    id: user.id,
    phone: user.phone || '',
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role,
    isNewUser: !user.name,
  };

  if (role === 'admin') {
    return base;
  }

  if (role === 'customer') {
    return {
      ...base,
      default_address: user.default_address,
      default_lat: user.default_lat,
      default_lng: user.default_lng,
      city: user.city,
      state: user.state,
      pincode: user.pincode,
    };
  }

  const parseJsonArray = (val) => {
    if (!val) return [];
    try {
      return typeof val === 'string' ? JSON.parse(val) : val;
    } catch {
      return [];
    }
  };

  return {
    ...base,
    bio: user.bio,
    service_category: user.service_category,
    skills: parseJsonArray(user.skills),
    languages: parseJsonArray(user.languages),
    experience_years: user.experience_years,
    gender: user.gender,
    date_of_birth: user.date_of_birth,
    address: user.address,
    service_radius: user.service_radius,
    service_charges: user.service_charges,
    is_available: Boolean(user.is_available),
    is_verified: Boolean(user.is_verified),
    rating: user.rating,
    total_reviews: user.total_reviews,
    total_jobs: user.total_jobs,
    city: user.city,
    state: user.state,
    pincode: user.pincode,
  };
}

// ─── Signup ─────────────────────────────────────────────────────────────────

async function signup(email, password, role) {
  const validEmail = assertEmail(email);
  const validPassword = assertPassword(password);
  const validRole = assertRole(role);

  // Check if user already exists
  const existing = findUserByEmail(validRole, validEmail);
  if (existing) {
    throw new AppError('An account with this email already exists. Please login instead.', 409, 'EMAIL_EXISTS');
  }

  // Hash password and create user
  const hashedPassword = await bcrypt.hash(validPassword, SALT_ROUNDS);
  const user = createUser(validRole, validEmail, hashedPassword);
  
  // Backup to Turso asynchronously
  if (validRole !== 'admin') {
    syncToTurso(validRole === 'customer' ? 'customers' : 'partners', user);
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: validRole,
  });

  return {
    user: formatUser(user, validRole),
    token,
    isNewUser: true,
  };
}

// ─── Login ──────────────────────────────────────────────────────────────────

async function login(email, password, role) {
  const validEmail = assertEmail(email);
  const validPassword = assertPassword(password);
  const validRole = assertRole(role);

  // Find user by email
  const user = findUserByEmail(validRole, validEmail);
  if (!user) {
    throw new AppError('Please create an account first.', 401, 'ACCOUNT_NOT_FOUND');
  }

  // Compare password
  const match = await bcrypt.compare(validPassword, user.password);
  if (!match) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: validRole,
  });

  return {
    user: formatUser(user, validRole),
    token,
    isNewUser: !user.name,
  };
}

module.exports = { signup, login, formatUser };
