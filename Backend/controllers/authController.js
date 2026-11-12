const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../database/connection');
const { validationResult } = require('express-validator');

const JWT_SECRET = process.env.JWT_SECRET || 'skillmap-dev-secret-key-change-in-production-2024';

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { email, password, name, college, year, branch } = req.body;

    const db = getDb();

    // Check if email exists
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert user
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, name, college, year, branch)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(email, password_hash, name, college || '', year || '', branch || '');

    const userId = result.lastInsertRowid;

    // Generate JWT
    const token = jwt.sign(
      { userId, email },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'Registration successful!',
      token,
      user: {
        id: userId,
        email,
        name,
        college: college || '',
        year: year || '',
        branch: branch || '',
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const db = getDb();
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        college: user.college,
        year: user.year,
        branch: user.branch,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
function getMe(req, res, next) {
  try {
    const db = getDb();
    const user = db.prepare('SELECT id, email, name, college, year, branch, bio, created_at FROM users WHERE id = ?').get(req.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// PUT /api/auth/profile
function updateProfile(req, res, next) {
  try {
    const { name, college, year, branch, bio } = req.body;
    const db = getDb();

    db.prepare(`
      UPDATE users SET name = ?, college = ?, year = ?, branch = ?, bio = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, college || '', year || '', branch || '', bio || '', req.userId);

    const user = db.prepare('SELECT id, email, name, college, year, branch, bio FROM users WHERE id = ?').get(req.userId);

    res.json({ message: 'Profile updated successfully.', user });
  } catch (err) {
    next(err);
  }
}

// PUT /api/auth/password
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const db = getDb();

    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(newPassword, salt);

    db.prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(password_hash, req.userId);

    res.json({ message: 'Password changed successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe, updateProfile, changePassword };
