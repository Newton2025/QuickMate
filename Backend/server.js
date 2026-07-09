require('dotenv').config();

const http = require('http');
const config = require('./src/config');
const app = require('./src/app');
const { initializeDatabase } = require('./src/database/init');
const { initSocketIO } = require('./src/utils/socketManager');

initializeDatabase();

const server = http.createServer(app);

// Initialize Socket.IO on the same HTTP server
initSocketIO(server);

server.listen(config.port, () => {
  console.log(`QuickMate API running on http://localhost:${config.port}`);
  console.log(`Health: http://localhost:${config.port}/api/health`);
  console.log(`Socket.IO: ws://localhost:${config.port}`);
});
