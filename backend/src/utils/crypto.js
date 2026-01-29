const crypto = require('crypto');

/**
 * Generate a cryptographically secure random token
 * @param {number} length - Length of the token in characters (default: 48)
 * @returns {string} - Hexadecimal token string
 */
function generateToken(length = 48) {
  // Each byte becomes 2 hex characters, so we need length/2 bytes
  const bytes = Math.ceil(length / 2);
  return crypto.randomBytes(bytes).toString('hex').slice(0, length);
}

/**
 * Generate a URL-safe base64 token
 * @param {number} length - Approximate length of the token
 * @returns {string} - URL-safe base64 token
 */
function generateUrlSafeToken(length = 48) {
  const bytes = Math.ceil(length * 0.75); // base64 expands by ~33%
  return crypto.randomBytes(bytes)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
    .slice(0, length);
}

/**
 * Hash a value using SHA-256
 * @param {string} value - Value to hash
 * @returns {string} - Hex-encoded hash
 */
function hashValue(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

module.exports = {
  generateToken,
  generateUrlSafeToken,
  hashValue
};
