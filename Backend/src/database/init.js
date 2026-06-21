const { db } = require('./db');

const TABLES = `
CREATE TABLE IF NOT EXISTS service_categories (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name        TEXT NOT NULL,
  description TEXT,
  icon        TEXT,
  is_active   INTEGER NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  phone           TEXT UNIQUE NOT NULL,
  name            TEXT,
  email           TEXT,
  avatar          TEXT,
  default_address TEXT,
  default_lat     REAL,
  default_lng     REAL,
  city            TEXT,
  state           TEXT,
  pincode         TEXT,
  is_active       INTEGER NOT NULL DEFAULT 1,
  created_at      DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at      DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS partners (
  id               TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  phone            TEXT UNIQUE NOT NULL,
  name             TEXT,
  email            TEXT,
  avatar           TEXT,
  bio              TEXT,
  service_category TEXT,
  skills           TEXT,
  experience_years INTEGER DEFAULT 0,
  is_available     INTEGER NOT NULL DEFAULT 0,
  is_verified      INTEGER NOT NULL DEFAULT 0,
  is_active        INTEGER NOT NULL DEFAULT 1,
  rating           REAL DEFAULT 0.0,
  total_reviews    INTEGER DEFAULT 0,
  total_jobs       INTEGER DEFAULT 0,
  current_lat      REAL,
  current_lng      REAL,
  city             TEXT,
  state            TEXT,
  pincode          TEXT,
  bank_account     TEXT,
  ifsc_code        TEXT,
  gender           TEXT,
  date_of_birth    TEXT,
  address          TEXT,
  service_radius   TEXT,
  service_charges  TEXT,
  languages        TEXT,
  created_at       DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at       DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bookings (
  id                  TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  customer_id         TEXT NOT NULL REFERENCES customers(id),
  partner_id          TEXT REFERENCES partners(id),
  service_category_id TEXT REFERENCES service_categories(id),
  status              TEXT NOT NULL DEFAULT 'pending',
  scheduled_at        DATETIME,
  address             TEXT,
  lat                 REAL,
  lng                 REAL,
  amount              REAL,
  payment_status      TEXT DEFAULT 'unpaid',
  notes               TEXT,
  created_at          DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at          DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  booking_id  TEXT NOT NULL UNIQUE REFERENCES bookings(id),
  customer_id TEXT NOT NULL REFERENCES customers(id),
  partner_id  TEXT NOT NULL REFERENCES partners(id),
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS partner_documents (
  id                  TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  partner_id          TEXT NOT NULL REFERENCES partners(id),
  document_type       TEXT NOT NULL,
  file_url            TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  rejection_reason    TEXT,
  created_at          DATETIME NOT NULL DEFAULT (datetime('now')),
  updated_at          DATETIME NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS email_otps (
  id         TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  email      TEXT NOT NULL,
  otp        TEXT NOT NULL,
  role       TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  used       INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT (datetime('now'))
);
`;

const TRIGGERS = `
CREATE TRIGGER IF NOT EXISTS customers_updated_at
AFTER UPDATE ON customers
FOR EACH ROW
BEGIN
  UPDATE customers SET updated_at = datetime('now') WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS partners_updated_at
AFTER UPDATE ON partners
FOR EACH ROW
BEGIN
  UPDATE partners SET updated_at = datetime('now') WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS bookings_updated_at
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
  UPDATE bookings SET updated_at = datetime('now') WHERE id = OLD.id;
END;

CREATE TRIGGER IF NOT EXISTS partner_documents_updated_at
AFTER UPDATE ON partner_documents
FOR EACH ROW
BEGIN
  UPDATE partner_documents SET updated_at = datetime('now') WHERE id = OLD.id;
END;
`;

const SEED_CATEGORIES = [
  { name: 'Plumbing', description: 'Pipe repairs, leaks, installations', icon: 'wrench' },
  { name: 'Electrical', description: 'Wiring, fixtures, repairs', icon: 'zap' },
  { name: 'Cleaning', description: 'Home and office cleaning', icon: 'sparkles' },
  { name: 'AC Repair', description: 'AC service and maintenance', icon: 'wind' },
  { name: 'Carpentry', description: 'Furniture and woodwork', icon: 'hammer' },
  { name: 'Painting', description: 'Interior and exterior painting', icon: 'paintbrush' },
];

const PARTNER_MIGRATIONS = [
  { column: 'gender', definition: 'TEXT' },
  { column: 'date_of_birth', definition: 'TEXT' },
  { column: 'address', definition: 'TEXT' },
  { column: 'service_radius', definition: 'TEXT' },
  { column: 'service_charges', definition: 'TEXT' },
  { column: 'languages', definition: 'TEXT' },
];

function migratePartnerColumns() {
  const existing = db.prepare('PRAGMA table_info(partners)').all();
  const names = new Set(existing.map((c) => c.name));

  for (const { column, definition } of PARTNER_MIGRATIONS) {
    if (!names.has(column)) {
      db.exec(`ALTER TABLE partners ADD COLUMN ${column} ${definition}`);
    }
  }
}

function seedServiceCategories() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM service_categories').get().c;
  if (count > 0) return;

  const insert = db.prepare(
    'INSERT INTO service_categories (name, description, icon) VALUES (@name, @description, @icon)'
  );

  const seedMany = db.transaction((categories) => {
    for (const cat of categories) {
      insert.run(cat);
    }
  });

  seedMany(SEED_CATEGORIES);
}

function initializeDatabase() {
  db.exec(TABLES);
  db.exec(TRIGGERS);
  migratePartnerColumns();
  seedServiceCategories();
}

module.exports = { initializeDatabase };
