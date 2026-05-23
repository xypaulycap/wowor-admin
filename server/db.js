const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false // Required for Neon and most hosted Postgres
  }
});

// Initialize the settings table and seed default values
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id SERIAL PRIMARY KEY,
        btc_address TEXT NOT NULL DEFAULT '18iDHBLyGNmqbU3MB4k5qFKxe82wH5HFtZ',
        usdt_address TEXT NOT NULL DEFAULT 'TYmjC53QRqaG1VExyg7sKVDLeb3bS6fJBi',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // Seed a default row if the table is empty
    const { rowCount } = await pool.query('SELECT id FROM settings LIMIT 1');
    if (rowCount === 0) {
      await pool.query('INSERT INTO settings (btc_address, usdt_address) VALUES ($1, $2)', [
        '18iDHBLyGNmqbU3MB4k5qFKxe82wH5HFtZ',
        'TYmjC53QRqaG1VExyg7sKVDLeb3bS6fJBi'
      ]);
      console.log('Database seeded with default wallet addresses.');
    }

    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Database initialization error:', err.message);
  }
};

module.exports = { pool, initDb };
