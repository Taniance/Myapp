const express = require('express');
const router = express.Router();
const pageService = require('../services/page.service');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validator');
const htmlGenerator = require('../utils/htmlGenerator');

// All routes require authentication
router.use(requireAuth);

// GET /api/pages - List user's pages
router.get('/', async (req, res) => {
  try {
    const pages = await pageService.getPagesByUserId(req.session.userId);
    res.json({ pages });
  } catch (err) {
    console.error('List pages error:', err);
    res.status(500).json({ error: 'Failed to list pages' });
  }
});

// POST /api/pages - Create new page
router.post('/', validate('pageConfig'), async (req, res) => {
  try {
    const page = await pageService.createPage(req.session.userId, req.validatedBody);

    // Generate static HTML
    await htmlGenerator.generatePageHtml(page.pageId);

    res.status(201).json({
      message: 'Page created successfully',
      page
    });
  } catch (err) {
    console.error('Create page error:', err);
    res.status(500).json({ error: 'Failed to create page' });
  }
});

// GET /api/pages/:pageId - Get page details
router.get('/:pageId', async (req, res) => {
  try {
    const page = await pageService.getPageById(req.params.pageId);

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    // Verify ownership
    if (page.user_id !== req.session.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get page images
    const images = await pageService.getPageImages(req.params.pageId);

    res.json({
      page,
      images
    });
  } catch (err) {
    console.error('Get page error:', err);
    res.status(500).json({ error: 'Failed to get page' });
  }
});

// PUT /api/pages/:pageId - Update page config
router.put('/:pageId', validate('pageConfig'), async (req, res) => {
  try {
    const page = await pageService.updatePage(
      req.params.pageId,
      req.session.userId,
      req.validatedBody
    );

    // Regenerate static HTML
    await htmlGenerator.generatePageHtml(req.params.pageId);

    res.json({
      message: 'Page updated successfully',
      page
    });
  } catch (err) {
    if (err.message === 'Page not found or access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('Update page error:', err);
    res.status(500).json({ error: 'Failed to update page' });
  }
});

// DELETE /api/pages/:pageId - Delete page
router.delete('/:pageId', async (req, res) => {
  try {
    await pageService.deletePage(req.params.pageId, req.session.userId);

    // Remove static HTML
    await htmlGenerator.deletePageHtml(req.params.pageId);

    res.json({ message: 'Page deleted successfully' });
  } catch (err) {
    if (err.message === 'Page not found or access denied') {
      return res.status(404).json({ error: err.message });
    }
    console.error('Delete page error:', err);
    res.status(500).json({ error: 'Failed to delete page' });
  }
});

module.exports = router;
