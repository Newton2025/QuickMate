const { createClient } = require('@supabase/supabase-js');
const config = require('../config');
const { db } = require('../database/db');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../utils/response');
const { assertPhone, assertRole, assertOtp } = require('../utils/validators');

const DEV_OTP = '123456';

function isSupabaseConfigured() {
  return Boolean(config.supabase.url && config.supabase.anonKey);
}

function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createClient(config.supabase.url, config.supabase.anonKey);
}

function findUserByPhone(role, phone) {
  const table = role === 'customer' ? 'customers' : 'partners';
  return db.prepare(`SELECT * FROM ${table} WHERE phone = ? AND is_active = 1`).get(phone);
}

function createUser(role, phone) {
  const table = role === 'customer' ? 'customers' : 'partners';
  const result = db.prepare(`INSERT INTO ${table} (phone) VALUES (?)`).run(phone);
  return db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(result.lastInsertRowid);
}

function formatUser(user, role) {
  const base = {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    role,
    isNewUser: !user.name,
  };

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

async function sendOtp(phone, role) {
  const validPhone = assertPhone(phone);
  assertRole(role);

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithOtp({ phone: validPhone });
    if (error) {
      throw new AppError(error.message, 400, 'OTP_SEND_FAILED');
    }
    return { message: 'OTP sent successfully', phone: validPhone, role };
  }

  if (!config.devOtpMode) {
    throw new AppError(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY, or enable DEV_OTP_MODE.',
      503,
      'OTP_UNAVAILABLE'
    );
  }

  return {
    message: 'OTP sent (dev mode). Use 123456 to verify.',
    phone: validPhone,
    role,
    devMode: true,
  };
}

async function verifyOtp(phone, otp, role) {
  const validPhone = assertPhone(phone);
  const validOtp = assertOtp(otp);
  const validRole = assertRole(role);

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.verifyOtp({
      phone: validPhone,
      token: validOtp,
      type: 'sms',
    });
    if (error) {
      throw new AppError('Invalid or expired OTP', 401, 'INVALID_OTP');
    }
  } else if (config.devOtpMode) {
    if (validOtp !== DEV_OTP) {
      throw new AppError('Invalid OTP. Use 123456 in dev mode.', 401, 'INVALID_OTP');
    }
  } else {
    throw new AppError('OTP verification unavailable', 503, 'OTP_UNAVAILABLE');
  }

  let user = findUserByPhone(validRole, validPhone);
  if (!user) {
    user = createUser(validRole, validPhone);
  }

  const token = signToken({
    id: user.id,
    phone: user.phone,
    role: validRole,
  });

  return {
    user: formatUser(user, validRole),
    token,
    isNewUser: !user.name,
  };
}

module.exports = { sendOtp, verifyOtp };
