/**
 * Centralized error handling utility
 */

/**
 * Log error with context information
 * @param {string} operation - The operation that failed
 * @param {Error|any} error - The error object
 * @param {Object} context - Additional context information
 */
const logError = (operation, error, context = {}) => {
  const errorInfo = {
    operation,
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    ...context
  };

  // Only show stack trace in development
  if (process.env.NODE_ENV !== 'development') {
    delete errorInfo.stack;
  }

  console.error(`[${operation}] Error:`, errorInfo);
};

/**
 * Handle database errors and return appropriate response
 * @param {Error} error - Database error
 * @param {Object} res - Express response object
 * @param {string} operation - Operation description
 */
const handleDatabaseError = (error, res, operation = 'Database operation') => {
  logError(operation, error, { type: 'database' });

  // Check for specific database errors
  if (error.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.errors?.map(err => ({
        field: err.path,
        message: err.message
      }))
    });
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists'
    });
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid reference to related resource'
    });
  }

  // Generic database error
  return res.status(500).json({
    success: false,
    message: 'Database operation failed. Please try again later.'
  });
};

/**
 * Handle authentication errors
 * @param {Error} error - Auth error
 * @param {Object} res - Express response object
 * @param {string} operation - Operation description
 */
const handleAuthError = (error, res, operation = 'Authentication') => {
  logError(operation, error, { type: 'authentication' });

  return res.status(500).json({
    success: false,
    message: 'Authentication failed. Please try again later.'
  });
};

/**
 * Handle validation errors
 * @param {Array} errors - Validation errors array
 * @param {Object} res - Express response object
 */
const handleValidationError = (errors, res) => {
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: errors
  });
};

/**
 * Handle generic server errors
 * @param {Error} error - Server error
 * @param {Object} res - Express response object
 * @param {string} operation - Operation description
 */
const handleServerError = (error, res, operation = 'Server operation') => {
  logError(operation, error, { type: 'server' });

  return res.status(500).json({
    success: false,
    message: 'Something went wrong. Please try again later.'
  });
};

/**
 * Async error wrapper for route handlers
 * @param {Function} fn - Async route handler function
 * @returns {Function} Wrapped function with error handling
 */
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Create error response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {any} details - Additional error details
 * @returns {Object} Error response object
 */
const createErrorResponse = (message, statusCode = 500, details = null) => {
  return {
    success: false,
    message,
    ...(details && { details }),
    timestamp: new Date().toISOString()
  };
};

module.exports = {
  logError,
  handleDatabaseError,
  handleAuthError,
  handleValidationError,
  handleServerError,
  asyncHandler,
  createErrorResponse
};
