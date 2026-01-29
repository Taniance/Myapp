const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

async function createPage(userId, config = {}) {
  const pageId = uuidv4();

  const {
    text_1 = 'Hello!',
    text_2 = '相册',
    text_3 = '欢迎',
    text_4 = '感谢',
    text_5 = 'I LOVE YOU',
    opacity = 80
  } = config;

  await db.query(
    `INSERT INTO page_configs (page_id, user_id, text_1, text_2, text_3, text_4, text_5, opacity)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [pageId, userId, text_1, text_2, text_3, text_4, text_5, opacity]
  );

  return {
    pageId,
    userId,
    text_1,
    text_2,
    text_3,
    text_4,
    text_5,
    opacity
  };
}

async function getPageById(pageId) {
  const pages = await db.query(
    'SELECT * FROM page_configs WHERE page_id = ?',
    [pageId]
  );

  if (!pages || pages.length === 0) {
    return null;
  }

  return pages[0];
}

async function getPagesByUserId(userId) {
  const pages = await db.query(
    `SELECT pc.*,
            (SELECT COUNT(*) FROM page_access pa WHERE pa.page_id = pc.page_id AND pa.is_revoked = 0) as active_tokens
     FROM page_configs pc
     WHERE pc.user_id = ?
     ORDER BY pc.created_at DESC`,
    [userId]
  );

  return pages || [];
}

async function updatePage(pageId, userId, config) {
  // Verify ownership
  const existing = await db.query(
    'SELECT page_id FROM page_configs WHERE page_id = ? AND user_id = ?',
    [pageId, userId]
  );

  if (!existing || existing.length === 0) {
    throw new Error('Page not found or access denied');
  }

  const updates = [];
  const values = [];

  if (config.text_1 !== undefined) {
    updates.push('text_1 = ?');
    values.push(config.text_1);
  }
  if (config.text_2 !== undefined) {
    updates.push('text_2 = ?');
    values.push(config.text_2);
  }
  if (config.text_3 !== undefined) {
    updates.push('text_3 = ?');
    values.push(config.text_3);
  }
  if (config.text_4 !== undefined) {
    updates.push('text_4 = ?');
    values.push(config.text_4);
  }
  if (config.text_5 !== undefined) {
    updates.push('text_5 = ?');
    values.push(config.text_5);
  }
  if (config.opacity !== undefined) {
    updates.push('opacity = ?');
    values.push(config.opacity);
  }

  if (updates.length === 0) {
    return getPageById(pageId);
  }

  updates.push('updated_at = NOW()');
  values.push(pageId);

  await db.query(
    `UPDATE page_configs SET ${updates.join(', ')} WHERE page_id = ?`,
    values
  );

  return getPageById(pageId);
}

async function deletePage(pageId, userId) {
  // Verify ownership
  const existing = await db.query(
    'SELECT page_id FROM page_configs WHERE page_id = ? AND user_id = ?',
    [pageId, userId]
  );

  if (!existing || existing.length === 0) {
    throw new Error('Page not found or access denied');
  }

  // Delete related tokens first
  await db.query('DELETE FROM page_access WHERE page_id = ?', [pageId]);

  // Delete related images
  await db.query('DELETE FROM user_images WHERE page_id = ?', [pageId]);

  // Delete page config
  await db.query('DELETE FROM page_configs WHERE page_id = ?', [pageId]);

  return true;
}

async function getPageImages(pageId) {
  const images = await db.query(
    'SELECT id, filename, file_size, storage_path FROM user_images WHERE page_id = ? ORDER BY id',
    [pageId]
  );
  return images || [];
}

module.exports = {
  createPage,
  getPageById,
  getPagesByUserId,
  updatePage,
  deletePage,
  getPageImages
};
