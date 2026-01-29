const express = require('express');
const router = express.Router();
const authService = require('../services/auth.service');
const { validate } = require('../middleware/validator');
const { authLimiter } = require('../middleware/rateLimiter');

// POST /api/auth/register
router.post('/register', authLimiter, validate('register'), async (req, res) => {
  try {
    const { username, password } = req.validatedBody;
    const user = await authService.registerUser(username, password);

    // Auto-login after registration
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.isVip = false;

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user.id,
        username: user.username
      }
    });
  } catch (err) {
    if (err.message === 'Username already exists') {
      return res.status(409).json({ error: err.message });
    }
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, validate('login'), async (req, res) => {
  try {
    const { username, password } = req.validatedBody;
    const user = await authService.loginUser(username, password);

    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.isVip = user.isVip;

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        isVip: user.isVip
      }
    });
  } catch (err) {
    if (err.message === 'Invalid username or password') {
      return res.status(401).json({ error: err.message });
    }
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
});

// GET /api/auth/me - Get current user info
router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  try {
    const user = await authService.getUserById(req.session.userId);
    if (!user) {
      req.session.destroy();
      return res.status(401).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Failed to get user info' });
  }
});

module.exports = router;
