const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { rateLimit } = require('express-rate-limit');
// @ts-ignore - TypeScript doesn't recognize Sequelize model exports properly
const { User } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const { handleAuthError, handleValidationError, asyncHandler } = require('../utils/errorHandler');
const {
  registerValidationRules,
  loginValidationRules,
  forgotPasswordValidationRules,
  resetPasswordValidationRules,
  
} = require('../middleware/validators/auth.validator');

/**
 * @typedef {import('express').Request} ExpressRequest
 * @typedef {import('express').Response} ExpressResponse
 * @typedef {import('express').NextFunction} NextFunction
 * @typedef {any} UserModel
 */

/**
 * Generate JWT token
 * @param {string|number} userId - The user ID to include in the token
 * @returns {string} JWT token
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined');
  }
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const router = express.Router();

// Rate limiting configurations
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs for auth endpoints
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 login attempts per windowMs
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 registration attempts per windowMs
  message: {
    success: false,
    message: 'Too many registration attempts, please try again later.'
  },
  standardHeaders: true,
});

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  registerLimiter,
  registerValidationRules,
  asyncHandler(async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return handleValidationError(errors.array(), res);
    }

    try {
      const { name, email, password, phone } = req.body;

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user (no email verification required)
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        isVerified: true // Auto-verify for now
      });

      // Generate JWT token
      const token = generateToken(user.id);

      res.json({
        success: true,
        message: 'User registered successfully.',
        data: {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        }
      });
    } catch (error) {
      const authError = error instanceof Error ? error : new Error(String(error));
      return handleAuthError(authError, res, 'User Registration');
    }
  })
);

// @route   POST /api/auth/login
// @desc    Login user and return JWT token (supports email or phone)
// @access  Public
router.post(
  '/login',
  loginValidationRules,
  loginLimiter,
  asyncHandler(async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return handleValidationError(errors.array(), res);
    }

    try {
      const { identifier, password } = req.body;

    // Determine if identifier is email or phone
    const isEmail = /\S+@\S+\.\S+/.test(identifier);
    const whereClause = isEmail 
      ? { email: identifier.toLowerCase() }
      : { phone: identifier };

    // Check if user exists (no email verification required for now)
    const user = await User.findOne({ where: whereClause });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'User logged in successfully',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
    } catch (error) {
      const authError = error instanceof Error ? error : new Error(String(error));
      return handleAuthError(authError, res, 'User Login');
    }
  })
);

// @route   GET /api/auth/me
// @desc    Get current user data
// @access  Private
router.get('/me', authenticateToken, async (
  /** @type {import('express').Request} */ req,
  /** @type {import('express').Response} */ res
) => {
  try {
    // The user's ID is attached to the request by the authenticateToken middleware
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is invalid.'
      });
    }

    const user = await User.findByPk(userId, {
      attributes: ['id', 'name', 'email', 'role', 'phone', 'address', 'profilePhoto', 'isVerified']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user data'
    });
  }
});

module.exports = router;
