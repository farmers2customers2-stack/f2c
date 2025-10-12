const { body, validationResult } = require('express-validator');
const { User } = require('../../models');
const logger = require('../../utils/logger');

/**
 * Validation rules for user registration
 */
const registerValidationRules = [
  // Name (Full Name)
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters')
    .matches(/^[a-zA-Z\s-']+$/).withMessage('Name must contain only letters, spaces, hyphens, and apostrophes')
    .escape(),

  // Email
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail()
    .custom(async (email, { req }) => {
      try {
        logger.debug(`Checking if email exists: ${email}`);
        const user = await User.findOne({ where: { email } });
        if (user) {
          logger.warn(`Registration attempt with existing email: ${email}`);
          throw new Error('Email is already registered');
        }
        return true;
      } catch (error) {
        logger.error('Error checking email existence:', {
          email,
          error: error.message,
          stack: error.stack
        });
        throw error;
      }
    }),

  // Password
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/\d/).withMessage('Password must contain at least one number')
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password must contain at least one special character'),

  // Confirm Password
  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),

  // Phone
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/).withMessage('Please enter a valid 10-digit Indian phone number')
    .custom(async (phone, { req }) => {
      try {
        logger.debug(`Checking if phone exists: ${phone}`);
        const user = await User.findOne({ where: { phone } });
        if (user) {
          logger.warn(`Registration attempt with existing phone: ${phone}`);
          throw new Error('Phone number is already registered');
        }
        return true;
      } catch (error) {
        logger.error('Error checking phone existence:', {
          phone,
          error: error.message,
          stack: error.stack
        });
        throw error;
      }
    }),

  // Address fields (optional)
  body('street').optional().trim().notEmpty().withMessage('Street is required if provided'),
  body('area').optional().trim().notEmpty().withMessage('Area is required if provided'),
  body('pincode').optional().matches(/^[1-9][0-9]{5}$/).withMessage('Please enter a valid pincode')
];

/**
 * Validation rules for user login
 */
const loginValidationRules = [
  body('identifier')
    .trim()
    .notEmpty().withMessage('Email or phone number is required')
    .custom((value, { req }) => {
      logger.debug(`Login attempt with identifier: ${value}`);
      // Check if it's a valid email or phone number
      const isEmail = /\S+@\S+\.\S+/.test(value);
      const isPhone = /^[6-9]\d{9}$/.test(value);
      
      if (!isEmail && !isPhone) {
        logger.warn(`Invalid login identifier format: ${value}`);
        throw new Error('Please enter a valid email address or 10-digit phone number');
      }
      return true;
    }),

  body('password')
    .notEmpty().withMessage('Password is required')
];

/**
 * Validation rules for forgot password
 */
const forgotPasswordValidationRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please enter a valid email address')
    .normalizeEmail()
];

/**
 * Validation rules for reset password
 */
const resetPasswordValidationRules = [
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/\d/).withMessage('Password must contain at least one number'),

  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
];


// Middleware to log validation errors
const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map(validation => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const errorMessages = errors.array().map(err => ({
      param: err.param,
      msg: err.msg,
      value: err.value
    }));

    logger.warn('Validation failed:', {
      path: req.path,
      method: req.method,
      body: req.body,
      errors: errorMessages,
      ip: req.ip,
      userAgent: req.get('user-agent')
    });

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  };
};

module.exports = {
  registerValidationRules: registerValidationRules,
  loginValidationRules: loginValidationRules,
  forgotPasswordValidationRules: forgotPasswordValidationRules,
  resetPasswordValidationRules: resetPasswordValidationRules,
  validate
};
