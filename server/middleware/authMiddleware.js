import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes - Verify JWT Token
export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token, excluding password
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ error: 'User not found, authorization failed.' });
      }

      next();
    } catch (error) {
      console.error('JWT Token Verification Error:', error);
      res.status(401).json({ error: 'Not authorized, token invalid or expired.' });
    }
  } else {
    res.status(401).json({ error: 'Not authorized, no token provided.' });
  }
};

// Check User Roles (RBAC Middleware)
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authorization required.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: Access denied. Required role: ${roles.join(' or ')}` });
    }
    next();
  };
};
