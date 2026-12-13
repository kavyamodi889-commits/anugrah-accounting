const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function initDatabase() {
  try {
    const check = await pool.query(
      "SELECT to_regclass('public.users') AS exists"
    );
    if (check.rows[0] && check.rows[0].exists) {
      return;
    }
    console.log('Initializing PostgreSQL schema...');
    const schemaPath = path.join(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(sql);
    console.log('PostgreSQL schema initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize PostgreSQL schema:', err.message);
    throw err;
  }
}

if (require.main === module) {
  initDatabase()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = initDatabase;
