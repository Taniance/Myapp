const tokenService = require('../services/token.service');

/**
 * Middleware to validate page access tokens
 */
async function validatePageToken(req, res, next) {
  const { pageId } = req.params;
  const { token } = req.query;

  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token required'
    });
  }

  try {
    const result = await tokenService.validateToken(pageId, token);

    if (!result.valid) {
      return res.status(403).json({
        error: 'Forbidden',
        message: result.reason
      });
    }

    // Attach access info to request for later use
    req.pageAccess = result.access;
    next();
  } catch (err) {
    console.error('Token validation error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to validate token'
    });
  }
}

module.exports = {
  validatePageToken
};
