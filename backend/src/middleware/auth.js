// Authentication middleware
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Please login to access this resource'
    });
  }
  next();
}

function requireVip(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Please login to access this resource'
    });
  }
  if (!req.session.isVip) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'VIP membership required for this feature'
    });
  }
  next();
}

module.exports = {
  requireAuth,
  requireVip
};
