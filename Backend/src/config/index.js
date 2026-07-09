const path = require('path');

const rootDir = path.resolve(__dirname, '../..');

module.exports = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  databasePath: path.resolve(rootDir, process.env.DATABASE_PATH || './data/quickmate.db'),
  encryptionKey: process.env.ENCRYPTION_KEY || 'dev-encryption-key-32chars!!',
  tursoUrl: process.env.TURSO_URL || '',
  tursoAuthToken: process.env.TURSO_AUTH_TOKEN || '',
};
