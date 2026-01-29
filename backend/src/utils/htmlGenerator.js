const fs = require('fs').promises;
const path = require('path');
const pageService = require('../services/page.service');

const TEMPLATE_PATH = path.join(__dirname, '../templates/gesture-page.html');
const OUTPUT_DIR = path.join(__dirname, '../../../static-pages');

// Default image URLs (test images)
const DEFAULT_IMAGE_URLS = Array.from({ length: 15 }, (_, i) => `/uploads/default/${i + 1}.jpg`);

async function generatePageHtml(pageId) {
  // Get page config from database
  const page = await pageService.getPageById(pageId);
  if (!page) {
    throw new Error('Page not found');
  }

  // Get user images if available
  const userImages = await pageService.getPageImages(pageId);

  // Determine image URLs
  let imageUrls;
  if (userImages && userImages.length > 0) {
    imageUrls = userImages.map(img => `/uploads/${img.storage_path}`);
  } else {
    imageUrls = DEFAULT_IMAGE_URLS;
  }

  // Read template
  let template = await fs.readFile(TEMPLATE_PATH, 'utf-8');

  // Calculate opacity values
  const opacityPercent = page.opacity || 80;
  const opacityCss = (opacityPercent / 100).toFixed(2);
  const opacityJs = opacityCss;

  // Prepare gesture texts array
  const gestureTexts = [
    page.text_1 || 'Hello!',
    page.text_2 || '相册',
    page.text_3 || '欢迎',
    page.text_4 || '感谢',
    page.text_5 || 'I LOVE YOU'
  ];

  // Replace template placeholders
  template = template.replace(/\{\{VIDEO_OPACITY_CSS\}\}/g, opacityCss);
  template = template.replace(/\{\{VIDEO_OPACITY_JS\}\}/g, opacityJs);
  template = template.replace(/\{\{IMAGE_URLS_JSON\}\}/g, JSON.stringify(imageUrls));
  template = template.replace(/\{\{GESTURE_TEXTS_JSON\}\}/g, JSON.stringify(gestureTexts));

  // Ensure output directory exists
  const pageDir = path.join(OUTPUT_DIR, pageId);
  await fs.mkdir(pageDir, { recursive: true });

  // Write generated HTML
  const outputPath = path.join(pageDir, 'index.html');
  await fs.writeFile(outputPath, template, 'utf-8');

  return outputPath;
}

async function deletePageHtml(pageId) {
  const pageDir = path.join(OUTPUT_DIR, pageId);
  try {
    await fs.rm(pageDir, { recursive: true, force: true });
  } catch (err) {
    // Ignore errors if directory doesn't exist
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
}

async function getPageHtmlPath(pageId) {
  const htmlPath = path.join(OUTPUT_DIR, pageId, 'index.html');
  try {
    await fs.access(htmlPath);
    return htmlPath;
  } catch {
    return null;
  }
}

module.exports = {
  generatePageHtml,
  deletePageHtml,
  getPageHtmlPath,
  DEFAULT_IMAGE_URLS
};
