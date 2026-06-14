const { checkConnection } = require('../database/db');
const { sendSuccess } = require('../utils/response');

function health(req, res) {
  const dbConnected = checkConnection();
  sendSuccess(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbConnected ? 'connected' : 'disconnected',
  });
}

module.exports = { health };
