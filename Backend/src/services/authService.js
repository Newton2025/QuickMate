const { createClient } = require('@supabase/supabase-js');
const { Resend } = require('resend');
const crypto = require('crypto');
const config = require('../config');
const { db } = require('../database/db');
const { signToken } = require('../utils/jwt');
const { AppError } = require('../utils/response');
const { assertPhone, assertEmail, assertRole, assertOtp } = require('../utils/validators');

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

// ─── User lookup helpers ────────────────────────────────────────────────────

function findUserByPhone(role, phone) {
  const table = role === 'customer' ? 'customers' : 'partners';
  return db.prepare(`SELECT * FROM ${table} WHERE phone = ? AND is_active = 1`).get(phone);
}

function findUserByEmail(role, email) {
  const table = role === 'customer' ? 'customers' : 'partners';
  return db.prepare(`SELECT * FROM ${table} WHERE email = ? AND is_active = 1`).get(email);
}

function createUser(role, phone) {
  const table = role === 'customer' ? 'customers' : 'partners';
  const result = db.prepare(`INSERT INTO ${table} (phone) VALUES (?)`).run(phone);
  return db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(result.lastInsertRowid);
}

function createUserByEmail(role, email) {
  const table = role === 'customer' ? 'customers' : 'partners';
  const result = db.prepare(`INSERT INTO ${table} (phone, email) VALUES (?, ?)`).run('', email);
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

// ─── Phone OTP ──────────────────────────────────────────────────────────────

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

// ─── Email OTP ──────────────────────────────────────────────────────────────

function generateOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

function getResendClient() {
  if (!config.resendApiKey) {
    throw new AppError(
      'Resend API key is not configured. Set RESEND_API_KEY in your .env file.',
      503,
      'EMAIL_UNAVAILABLE'
    );
  }
  return new Resend(config.resendApiKey);
}

async function sendEmailOtp(email, role) {
  const validEmail = assertEmail(email);
  assertRole(role);

  const resend = getResendClient();
  const otp = generateOtp();

  // Store OTP in database with 5 minute expiry
  db.prepare(`
    INSERT INTO email_otps (email, otp, role, expires_at)
    VALUES (?, ?, ?, datetime('now', '+5 minutes'))
  `).run(validEmail, otp, role);

  // Mark any previous unused OTPs as used
  db.prepare(`
    UPDATE email_otps
    SET used = 1
    WHERE email = ? AND role = ? AND used = 0
      AND id != (SELECT id FROM email_otps WHERE email = ? AND role = ? AND used = 0 ORDER BY created_at DESC LIMIT 1)
  `).run(validEmail, role, validEmail, role);

  // Send email via Resend
  const { error } = await resend.emails.send({
    from: config.resendFrom,
    to: [validEmail],
    subject: `${otp} is your QuickMate verification code`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #ffffff;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700;">
            <span style="color: #1a1a1a;">Quick</span><span style="color: #7c3aed;">Mate</span>
          </h1>
        </div>
        <div style="background: #f8f7ff; border-radius: 16px; padding: 32px; text-align: center;">
          <p style="margin: 0 0 8px 0; font-size: 16px; color: #555;">Your verification code is</p>
          <div style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #7c3aed; padding: 16px 0;">
            ${otp}
          </div>
          <p style="margin: 16px 0 0 0; font-size: 13px; color: #888;">
            This code expires in <strong>5 minutes</strong>. Do not share it with anyone.
          </p>
        </div>
        <p style="margin: 24px 0 0 0; font-size: 12px; color: #aaa; text-align: center;">
          If you didn't request this code, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  if (error) {
    throw new AppError('Failed to send verification email. Please try again.', 500, 'EMAIL_SEND_FAILED');
  }

  return {
    message: 'OTP sent to your email',
    email: validEmail,
    role,
  };
}

async function verifyEmailOtp(email, otp, role) {
  const validEmail = assertEmail(email);
  const validOtp = assertOtp(otp);
  const validRole = assertRole(role);

  // Find the latest unused OTP for this email and role
  const record = db.prepare(`
    SELECT * FROM email_otps
    WHERE email = ? AND role = ? AND used = 0
    ORDER BY created_at DESC
    LIMIT 1
  `).get(validEmail, validRole);

  if (!record) {
    throw new AppError('No OTP found. Please request a new one.', 401, 'OTP_NOT_FOUND');
  }

  // Check expiry
  const expiresAt = new Date(record.expires_at + 'Z');
  if (new Date() > expiresAt) {
    db.prepare('UPDATE email_otps SET used = 1 WHERE id = ?').run(record.id);
    throw new AppError('OTP has expired. Please request a new one.', 401, 'OTP_EXPIRED');
  }

  // Verify OTP
  if (record.otp !== validOtp) {
    throw new AppError('Invalid OTP. Please try again.', 401, 'INVALID_OTP');
  }

  // Mark OTP as used
  db.prepare('UPDATE email_otps SET used = 1 WHERE id = ?').run(record.id);

  // Find or create user by email
  let user = findUserByEmail(validRole, validEmail);
  if (!user) {
    user = createUserByEmail(validRole, validEmail);
  }

  const token = signToken({
    id: user.id,
    phone: user.phone || '',
    email: user.email,
    role: validRole,
  });

  return {
    user: formatUser(user, validRole),
    token,
    isNewUser: !user.name,
  };
}

module.exports = { sendOtp, verifyOtp, sendEmailOtp, verifyEmailOtp };

