const path = require('path');

const rootDir = path.resolve(__dirname, '../..');

module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  databasePath: path.resolve(rootDir, process.env.DATABASE_PATH || './data/quickmate.db'),
  supabase: {
    url: process.env.SUPABASE_URL || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  devOtpMode: process.env.DEV_OTP_MODE === 'true',
  encryptionKey: process.env.ENCRYPTION_KEY || 'dev-encryption-key-32chars!!',
};
