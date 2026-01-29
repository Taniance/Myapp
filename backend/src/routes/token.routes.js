const express = require('express');
const router = express.Router();
const tokenService = require('../services/token.service');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validator');

// All routes require authentication
router.use(requireAuth);

// POST /api/pages/:pageId/tokens - Create access token
router.post('/:pageId/tokens', validate('createToken'), async (req, res) => {
  try {
    const { expires_at, max_visits } = req.validatedBody;
    const token = await tokenService.createAccessToken(
      req.params.pageId,
      req.session.userId,
      { expires_at, max_visits }
    );

    res.status(201).json({
      message: 'Access token created successfully',
      token
    });
  } catch (err) {
    if (err.message === 'Page not found or access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('Create token error:', err);
    res.status(500).json({ error: 'Failed to create access token' });
  }
});

// GET /api/pages/:pageId/tokens - List tokens for a page
router.get('/:pageId/tokens', async (req, res) => {
  try {
    const tokens = await tokenService.getTokensByPageId(
      req.params.pageId,
      req.session.userId
    );

    res.json({ tokens });
  } catch (err) {
    if (err.message === 'Page not found or access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('List tokens error:', err);
    res.status(500).json({ error: 'Failed to list tokens' });
  }
});

// DELETE /api/tokens/:tokenId - Revoke/delete token
router.delete('/tokens/:tokenId', async (req, res) => {
  try {
    await tokenService.deleteToken(
      parseInt(req.params.tokenId),
      req.session.userId
    );

    res.json({ message: 'Token deleted successfully' });
  } catch (err) {
    if (err.message === 'Token not found' || err.message === 'Access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('Delete token error:', err);
    res.status(500).json({ error: 'Failed to delete token' });
  }
});

// PATCH /api/tokens/:tokenId/revoke - Revoke token without deleting
router.patch('/tokens/:tokenId/revoke', async (req, res) => {
  try {
    await tokenService.revokeToken(
      parseInt(req.params.tokenId),
      req.session.userId
    );

    res.json({ message: 'Token revoked successfully' });
  } catch (err) {
    if (err.message === 'Token not found' || err.message === 'Access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('Revoke token error:', err);
    res.status(500).json({ error: 'Failed to revoke token' });
  }
});

module.exports = router;
