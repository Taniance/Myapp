const fs = require('fs').promises;
const path = require('path');
const db = require('../config/database');
const pageService = require('./page.service');
const htmlGenerator = require('../utils/htmlGenerator');

const UPLOADS_DIR = path.join(__dirname, '../../../uploads');
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB
const MAX_IMAGES_PER_PAGE = 15;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

async function uploadImage(userId, pageId, file) {
  // Verify VIP status (should be checked by middleware, but double-check)
  const user = await db.query('SELECT is_vip FROM users WHERE id = ?', [userId]);
  if (!user || user.length === 0 || !user[0].is_vip) {
    throw new Error('VIP membership required');
  }

  // Verify page ownership
  const page = await pageService.getPageById(pageId);
  if (!page || page.user_id !== userId) {
    throw new Error('Page not found or access denied');
  }

  // Check current image count
  const currentImages = await db.query(
    'SELECT COUNT(*) as count FROM user_images WHERE page_id = ?',
    [pageId]
  );
  if (currentImages[0].count >= MAX_IMAGES_PER_PAGE) {
    throw new Error(`Maximum ${MAX_IMAGES_PER_PAGE} images allowed per page`);
  }

  // Validate file
  if (!file) {
    throw new Error('No file provided');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File size exceeds 15MB limit');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new Error('Invalid file type. Allowed: JPEG, PNG, GIF, WebP');
  }

  // Create user upload directory
  const userDir = path.join(UPLOADS_DIR, userId.toString(), pageId);
  await fs.mkdir(userDir, { recursive: true });

  // Generate unique filename
  const ext = path.extname(file.originalname);
  const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`;
  const storagePath = path.join(userId.toString(), pageId, filename);
  const fullPath = path.join(UPLOADS_DIR, storagePath);

  // Move file from temp to permanent location
  await fs.rename(file.path, fullPath);

  // Save to database
  const result = await db.query(
    `INSERT INTO user_images (user_id, page_id, filename, original_name, file_size, mime_type, storage_path)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, pageId, filename, file.originalname, file.size, file.mimetype, storagePath]
  );

  // Regenerate page HTML with new images
  await htmlGenerator.generatePageHtml(pageId);

  return {
    id: Number(result.insertId),
    filename,
    originalName: file.originalname,
    size: file.size,
    mimeType: file.mimetype,
    url: `/uploads/${storagePath}`
  };
}

async function deleteImage(userId, imageId) {
  // Get image info
  const images = await db.query(
    'SELECT * FROM user_images WHERE id = ? AND user_id = ?',
    [imageId, userId]
  );

  if (!images || images.length === 0) {
    throw new Error('Image not found or access denied');
  }

  const image = images[0];

  // Delete file from disk
  const fullPath = path.join(UPLOADS_DIR, image.storage_path);
  try {
    await fs.unlink(fullPath);
  } catch (err) {
    console.error('Failed to delete file:', err);
    // Continue even if file deletion fails
  }

  // Delete from database
  await db.query('DELETE FROM user_images WHERE id = ?', [imageId]);

  // Regenerate page HTML
  await htmlGenerator.generatePageHtml(image.page_id);

  return true;
}

async function getImagesByPageId(pageId, userId) {
  // Verify ownership
  const page = await pageService.getPageById(pageId);
  if (!page || page.user_id !== userId) {
    throw new Error('Page not found or access denied');
  }

  const images = await db.query(
    `SELECT id, filename, original_name, file_size, mime_type, storage_path, created_at
     FROM user_images
     WHERE page_id = ?
     ORDER BY created_at`,
    [pageId]
  );

  return (images || []).map(img => ({
    id: img.id,
    filename: img.filename,
    originalName: img.original_name,
    size: img.file_size,
    mimeType: img.mime_type,
    url: `/uploads/${img.storage_path}`,
    createdAt: img.created_at
  }));
}

async function reorderImages(userId, pageId, imageIds) {
  // Verify ownership
  const page = await pageService.getPageById(pageId);
  if (!page || page.user_id !== userId) {
    throw new Error('Page not found or access denied');
  }

  // This would require adding an 'order' column to user_images
  // For simplicity, we'll skip this implementation for now
  // The images are ordered by creation date

  throw new Error('Image reordering not yet implemented');
}

module.exports = {
  uploadImage,
  deleteImage,
  getImagesByPageId,
  reorderImages,
  MAX_FILE_SIZE,
  MAX_IMAGES_PER_PAGE,
  ALLOWED_MIME_TYPES
};
