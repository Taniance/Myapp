const bcrypt = require('bcrypt');
const db = require('../config/database');

const SALT_ROUNDS = 12;

async function registerUser(username, password) {
  // Check if username exists
  const existing = await db.query(
    'SELECT id FROM users WHERE username = ?',
    [username]
  );

  if (existing && existing.length > 0) {
    throw new Error('Username already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Insert user
  const result = await db.query(
    'INSERT INTO users (username, password) VALUES (?, ?)',
    [username, hashedPassword]
  );

  return {
    id: Number(result.insertId),
    username
  };
}

async function loginUser(username, password) {
  // Get user
  const users = await db.query(
    'SELECT id, username, password, is_vip FROM users WHERE username = ?',
    [username]
  );

  if (!users || users.length === 0) {
    throw new Error('Invalid username or password');
  }

  const user = users[0];

  // Verify password
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new Error('Invalid username or password');
  }

  return {
    id: user.id,
    username: user.username,
    isVip: user.is_vip === 1
  };
}

async function getUserById(userId) {
  const users = await db.query(
    'SELECT id, username, is_vip, created_at FROM users WHERE id = ?',
    [userId]
  );

  if (!users || users.length === 0) {
    return null;
  }

  const user = users[0];
  return {
    id: user.id,
    username: user.username,
    isVip: user.is_vip === 1,
    createdAt: user.created_at
  };
}

module.exports = {
  registerUser,
  loginUser,
  getUserById
};
