const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * @typedef {Object} JwtPayload
 * @property {string} userId - The user ID from the JWT token
 * @property {string} [role] - Optional user role
 */

/**
 * @typedef {import('express').Request} ExpressRequest
 * @typedef {import('express').Response} ExpressResponse
 * @typedef {import('express').NextFunction} NextFunction
 */

// Note: Augmenting types is not valid in plain JS runtime; keep runtime-only shape on req.user

/**
 * Middleware to verify JWT token
 * @param {ExpressRequest} req
 * @param {ExpressResponse} res
 * @param {NextFunction} next
 * @returns {Promise<void>}
 */
const authenticateToken = async (
  /** @type {import('express').Request} */ req,
  /** @type {import('express').Response} */ res,
  /** @type {import('express').NextFunction} */ next
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }
    
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded !== 'object' || !decoded || typeof decoded === 'string' || !decoded.userId) {
      res.status(401).json({ success: false, message: 'Invalid token' });
      return;
    }
    // Type assertion for JWT payload with custom userId property
    const payload = /** @type {JwtPayload} */ (decoded);
    const user = await User.findByPk(payload.userId);
    
    if (!user) {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid token - user not found' 
      });
      return;
    }

    const userData = user.get({ plain: true });
    req.user = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role
    };
    next();
  } catch (error) {
    if (error instanceof Error && error.name === 'JsonWebTokenError') {
      res.status(401).json({ 
        success: false, 
        message: 'Invalid token' 
      });
      return;
    }
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      res.status(401).json({ 
        success: false, 
        message: 'Token expired' 
      });
      return;
    }
    
    console.error('Auth middleware error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during authentication' 
    });
  }
};

/**
 * Middleware to check if user is admin
 * @param {ExpressRequest} req
 * @param {ExpressResponse} res
 * @param {NextFunction} next
 * @returns {void}
 */
const requireAdmin = (
  /** @type {import('express').Request} */ req,
  /** @type {import('express').Response} */ res,
  /** @type {import('express').NextFunction} */ next
) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
    return;
  }
  
  if (req.user.role !== 'admin') {
    res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
    return;
  }
  next();
};

/**
 * Middleware to check if user is admin or delivery person
 * @param {ExpressRequest} req
 * @param {ExpressResponse} res
 * @param {NextFunction} next
 * @returns {void}
 */
const requireStaff = (
  /** @type {import('express').Request} */ req,
  /** @type {import('express').Response} */ res,
  /** @type {import('express').NextFunction} */ next
) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
    return;
  }
  
  if (!['admin', 'delivery'].includes(req.user.role || '')) {
    res.status(403).json({ 
      success: false, 
      message: 'Staff access required' 
    });
    return;
  }
  next();
};

/**
 * Optional authentication - doesn't fail if no token
 * @param {ExpressRequest} req
 * @param {ExpressResponse} res
 * @param {NextFunction} next
 * @returns {Promise<void>}
 */
const optionalAuth = async (
  /** @type {import('express').Request} */ req,
  /** @type {import('express').Response} */ res,
  /** @type {import('express').NextFunction} */ next
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded && typeof decoded === 'object' && !Array.isArray(decoded) && decoded.userId) {
      const user = await User.findByPk(decoded.userId);
      if (user) {
        // Extract the dataValues from the Sequelize model
    const userData = user.get({ plain: true });
    req.user = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role
    };
      }
    }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireStaff,
  optionalAuth
};
