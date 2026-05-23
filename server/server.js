require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { pool, initDb } = require('./db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const JWT_SECRET = process.env.JWT_SECRET;

// Initialize the database on startup
initDb();

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
};

// Routes
app.get('/', (req, res) => {
  res.send('Admin API is running 🚀');
});

// Login Endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = jwt.sign(
      { email: ADMIN_EMAIL, role: 'admin' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token
    });
  } else {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }
});

// GET Settings (Public)
app.get('/api/settings', async (req, res) => {
  try {
    const result = await pool.query('SELECT btc_address, usdt_address FROM settings LIMIT 1');
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Settings not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GET /api/settings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST Settings (Protected)
app.post('/api/settings', authenticateToken, async (req, res) => {
  const { btc_address, usdt_address } = req.body;

  if (!btc_address && !usdt_address) {
    return res.status(400).json({ message: 'Nothing to update' });
  }

  try {
    // Build dynamic update query based on what was provided
    const fields = [];
    const values = [];
    let idx = 1;

    if (btc_address) {
      fields.push(`btc_address = $${idx++}`);
      values.push(btc_address);
    }
    if (usdt_address) {
      fields.push(`usdt_address = $${idx++}`);
      values.push(usdt_address);
    }

    fields.push(`updated_at = NOW()`);

    const query = `UPDATE settings SET ${fields.join(', ')} WHERE id = (SELECT id FROM settings LIMIT 1) RETURNING *`;
    const result = await pool.query(query, values);

    res.json({ success: true, message: 'Settings updated successfully', settings: result.rows[0] });
  } catch (err) {
    console.error('POST /api/settings error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start server (local dev only — Vercel handles this in production)
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;