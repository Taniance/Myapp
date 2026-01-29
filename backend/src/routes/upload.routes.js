const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const uploadService = require('../services/upload.service');
const { requireVip } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Temp directory for uploads
    cb(null, path.join(__dirname, '../../../uploads/temp'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (uploadService.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Allowed: JPEG, PNG, GIF, WebP'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: uploadService.MAX_FILE_SIZE
  }
});

// All routes require VIP
router.use(requireVip);

// POST /api/pages/:pageId/images - Upload image
router.post('/:pageId/images', upload.single('image'), async (req, res) => {
  try {
    const image = await uploadService.uploadImage(
      req.session.userId,
      req.params.pageId,
      req.file
    );

    res.status(201).json({
      message: 'Image uploaded successfully',
      image
    });
  } catch (err) {
    // Clean up uploaded file on error
    if (req.file && req.file.path) {
      const fs = require('fs').promises;
      try {
        await fs.unlink(req.file.path);
      } catch (cleanupErr) {
        console.error('Failed to cleanup temp file:', cleanupErr);
      }
    }

    if (err.message.includes('not found') || err.message.includes('access denied')) {
      return res.status(404).json({ error: err.message });
    }
    if (err.message.includes('Maximum') || err.message.includes('limit') || err.message.includes('Invalid')) {
      return res.status(400).json({ error: err.message });
    }
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// GET /api/pages/:pageId/images - List images for a page
router.get('/:pageId/images', async (req, res) => {
  try {
    const images = await uploadService.getImagesByPageId(
      req.params.pageId,
      req.session.userId
    );

    res.json({ images });
  } catch (err) {
    if (err.message.includes('not found') || err.message.includes('access denied')) {
      return res.status(404).json({ error: err.message });
    }
    console.error('List images error:', err);
    res.status(500).json({ error: 'Failed to list images' });
  }
});

// DELETE /api/images/:imageId - Delete image
router.delete('/images/:imageId', async (req, res) => {
  try {
    await uploadService.deleteImage(
      req.session.userId,
      parseInt(req.params.imageId)
    );

    res.json({ message: 'Image deleted successfully' });
  } catch (err) {
    if (err.message.includes('not found') || err.message.includes('access denied')) {
      return res.status(404).json({ error: err.message });
    }
    console.error('Delete image error:', err);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

// Error handler for multer errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size exceeds 15MB limit' });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
});

module.exports = router;
