const { createClient } = require('@libsql/client');
const config = require('../config');

let tursoClient = null;

if (config.tursoUrl && config.tursoAuthToken) {
  try {
    tursoClient = createClient({
      url: config.tursoUrl,
      authToken: config.tursoAuthToken,
    });
    console.log('Turso client initialized for backup storage.');
  } catch (err) {
    console.error('Failed to initialize Turso client:', err.message);
  }
}

/**
 * Syncs a user record to the Turso database as a write-only backup.
 * This function should be called asynchronously (fire-and-forget).
 * @param {'customers'|'partners'} table
 * @param {Object} data - The user data to backup
 */
async function syncToTurso(table, data) {
  if (!tursoClient) return;

  try {
    const keys = Object.keys(data);
    const placeholders = keys.map(() => '?').join(', ');
    const values = keys.map((k) => {
      // LibSQL doesn't support complex objects directly, so stringify arrays/objects
      const val = data[k];
      return (typeof val === 'object' && val !== null) ? JSON.stringify(val) : val;
    });

    const query = `
      INSERT OR REPLACE INTO ${table} (${keys.join(', ')})
      VALUES (${placeholders})
    `;

    await tursoClient.execute({ sql: query, args: values });
  } catch (err) {
    // Only log the error, do not crash the application
    console.error(`[Turso Backup Error] Failed to sync ${table} record ${data.id}:`, err.message);
  }
}

module.exports = { syncToTurso };
