/**
 * @fileoverview JWT Authentication Middleware for StudyMatch.
 * Verifies Bearer tokens in request headers to protect private endpoints
 * and attaches the authenticated user's ID to req.user.
 */

const jwt = require('jsonwebtoken');

/**
 * Protects routes by validating the Authorization JWT token.
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Private routes expect the same Bearer token created by authController.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Not authorized. No authentication token provided.');
    err.statusCode = 401;
    return next(err);
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Controllers use this ID to scope database records to the authenticated user.
    req.user = { id: decoded.id };
    next();
  } catch (error) {
    const err = new Error('Not authorized. Invalid or expired token.');
    err.statusCode = 401;
    next(err);
  }
};

module.exports = { protect };