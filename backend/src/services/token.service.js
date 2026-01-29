const db = require('../config/database');
const { generateToken } = require('../utils/crypto');
const pageService = require('./page.service');

async function createAccessToken(pageId, userId, options = {}) {
  // Verify page ownership
  const page = await pageService.getPageById(pageId);
  if (!page || page.user_id !== userId) {
    throw new Error('Page not found or access denied');
  }

  const token = generateToken(48);
  const { expires_at = null, max_visits = null } = options;

  await db.query(
    `INSERT INTO page_access (page_id, access_token, expires_at, max_visits)
     VALUES (?, ?, ?, ?)`,
    [pageId, token, expires_at, max_visits]
  );

  return {
    token,
    pageId,
    expiresAt: expires_at,
    maxVisits: max_visits,
    accessUrl: `/p/${pageId}?token=${token}`
  };
}

async function validateToken(pageId, token) {
  const results = await db.query(
    `SELECT * FROM page_access
     WHERE page_id = ? AND access_token = ? AND is_revoked = 0`,
    [pageId, token]
  );

  if (!results || results.length === 0) {
    return { valid: false, reason: 'Token not found or revoked' };
  }

  const access = results[0];

  // Check expiration
  if (access.expires_at && new Date(access.expires_at) < new Date()) {
    return { valid: false, reason: 'Token has expired' };
  }

  // Check visit count
  if (access.max_visits !== null && access.visit_count >= access.max_visits) {
    return { valid: false, reason: 'Maximum visits reached' };
  }

  return { valid: true, access };
}

async function recordVisit(tokenId) {
  await db.query(
    `UPDATE page_access
     SET visit_count = visit_count + 1, last_used_at = NOW()
     WHERE id = ?`,
    [tokenId]
  );
}

async function getTokensByPageId(pageId, userId) {
  // Verify ownership first
  const page = await pageService.getPageById(pageId);
  if (!page || page.user_id !== userId) {
    throw new Error('Page not found or access denied');
  }

  const tokens = await db.query(
    `SELECT id, access_token, expires_at, max_visits, visit_count, is_revoked, created_at, last_used_at
     FROM page_access
     WHERE page_id = ?
     ORDER BY created_at DESC`,
    [pageId]
  );

  return tokens || [];
}

async function revokeToken(tokenId, userId) {
  // Get token info to verify ownership
  const tokens = await db.query(
    `SELECT pa.*, pc.user_id
     FROM page_access pa
     JOIN page_configs pc ON pa.page_id = pc.page_id
     WHERE pa.id = ?`,
    [tokenId]
  );

  if (!tokens || tokens.length === 0) {
    throw new Error('Token not found');
  }

  if (tokens[0].user_id !== userId) {
    throw new Error('Access denied');
  }

  await db.query(
    'UPDATE page_access SET is_revoked = 1 WHERE id = ?',
    [tokenId]
  );

  return true;
}

async function deleteToken(tokenId, userId) {
  // Get token info to verify ownership
  const tokens = await db.query(
    `SELECT pa.*, pc.user_id
     FROM page_access pa
     JOIN page_configs pc ON pa.page_id = pc.page_id
     WHERE pa.id = ?`,
    [tokenId]
  );

  if (!tokens || tokens.length === 0) {
    throw new Error('Token not found');
  }

  if (tokens[0].user_id !== userId) {
    throw new Error('Access denied');
  }

  await db.query('DELETE FROM page_access WHERE id = ?', [tokenId]);

  return true;
}

module.exports = {
  createAccessToken,
  validateToken,
  recordVisit,
  getTokensByPageId,
  revokeToken,
  deleteToken
};
