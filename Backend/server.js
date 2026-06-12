require('dotenv').config();

const config = require('./src/config');
const app = require('./src/app');
const { initializeDatabase } = require('./src/database/init');

initializeDatabase();

app.listen(config.port, () => {
  console.log(`QuickMate API running on http://localhost:${config.port}`);
  console.log(`Health: http://localhost:${config.port}/api/health`);
});
