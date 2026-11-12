const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { generateToken } = require('../utils/tokenUtils');

async function register({ email, password, name, college = '', year = '', branch = '', role = 'student' }) {
  const existing = db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 400;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  const res = db.run(
    'INSERT INTO users (email, password_hash, name, college, year, branch, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [email.toLowerCase().trim(), passwordHash, name.trim(), college.trim(), year.trim(), branch.trim(), role]
  );

  const user = db.get('SELECT id, name, email, college, year, branch, role, created_at FROM users WHERE id = ?', [res.lastInsertRowid]);
  const token = generateToken({ userId: user.id, email: user.email, role: user.role });

  return { user, token };
}

async function login({ email, password }) {
  const user = db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken({ userId: user.id, email: user.email, role: user.role || 'student' });
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    college: user.college,
    year: user.year,
    branch: user.branch,
    bio: user.bio,
    role: user.role || 'student',
    created_at: user.created_at,
  };

  return { user: safeUser, token };
}

function getProfile(userId) {
  const user = db.get('SELECT id, name, email, college, year, branch, bio, role, created_at FROM users WHERE id = ?', [userId]);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
}

function updateProfile(userId, { name, college, year, branch, bio }) {
  const current = getProfile(userId);
  const updatedName = name !== undefined ? name.trim() : current.name;
  const updatedCollege = college !== undefined ? college.trim() : current.college;
  const updatedYear = year !== undefined ? year.trim() : current.year;
  const updatedBranch = branch !== undefined ? branch.trim() : current.branch;
  const updatedBio = bio !== undefined ? bio.trim() : current.bio;

  db.run(
    'UPDATE users SET name = ?, college = ?, year = ?, branch = ?, bio = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [updatedName, updatedCollege, updatedYear, updatedBranch, updatedBio, userId]
  );

  return getProfile(userId);
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = db.get('SELECT password_hash FROM users WHERE id = ?', [userId]);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isMatch) {
    const err = new Error('Current password does not match');
    err.statusCode = 400;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const newHash = await bcrypt.hash(newPassword, salt);
  db.run('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newHash, userId]);
  return true;
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
};
