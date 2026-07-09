require('dotenv').config();

const { initializeDatabase, cleanDatabase } = require('./src/database/init');

// Ensure tables exist first
initializeDatabase();

console.log('');
console.log('============================================');
console.log('  QuickMate - Database Cleanup');
console.log('============================================');
console.log('');

const tables = cleanDatabase();

console.log('Cleared tables:');
tables.forEach((t) => console.log(`  ✓ ${t}`));
console.log('');

// Verify
const { db } = require('./src/database/db');
const counts = {};
for (const t of tables) {
  try {
    counts[t] = db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c;
  } catch {
    counts[t] = 'N/A';
  }
}

const catCount = db.prepare('SELECT COUNT(*) AS c FROM service_categories').get().c;

console.log('Row counts after cleanup:');
for (const [table, count] of Object.entries(counts)) {
  console.log(`  ${table}: ${count}`);
}
console.log(`  service_categories: ${catCount} (preserved)`);
console.log('');
console.log('✅ Database cleaned successfully!');
console.log('');
