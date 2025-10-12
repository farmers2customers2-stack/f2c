const { authenticateToken, requireAdmin } = require('./auth');

// Re-export admin middleware for backward compatibility
module.exports = requireAdmin;
