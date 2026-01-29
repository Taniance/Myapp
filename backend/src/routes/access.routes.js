const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs').promises;
const { validatePageToken } = require('../middleware/tokenValidator');
const { accessLimiter } = require('../middleware/rateLimiter');
const tokenService = require('../services/token.service');
const htmlGenerator = require('../utils/htmlGenerator');

const STATIC_PAGES_DIR = path.join(__dirname, '../../../static-pages');

// GET /p/:pageId - Access page with token
router.get('/:pageId', accessLimiter, validatePageToken, async (req, res) => {
  try {
    const { pageId } = req.params;

    // Record the visit
    await tokenService.recordVisit(req.pageAccess.id);

    // Check if static HTML exists
    const htmlPath = path.join(STATIC_PAGES_DIR, pageId, 'index.html');

    try {
      await fs.access(htmlPath);
      // Serve the static HTML file
      res.sendFile(htmlPath);
    } catch {
      // Generate HTML if it doesn't exist
      await htmlGenerator.generatePageHtml(pageId);
      res.sendFile(htmlPath);
    }
  } catch (err) {
    console.error('Page access error:', err);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to load page'
    });
  }
});

module.exports = router;
