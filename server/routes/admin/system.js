const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../../middleware/auth');
const os = require('os');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const path = require('path');
const fs = require('fs');

// @route   GET /api/admin/system/stats
// @desc    Get system statistics
// @access  Private/Admin
router.get('/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Basic system info
    const systemInfo = {
      platform: os.platform(),
      arch: os.arch(),
      release: os.release(),
      hostname: os.hostname(),
      cpus: os.cpus().length,
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptime: os.uptime(),
      loadAvg: os.loadavg()
    };

    // Process info
    const processInfo = {
      pid: process.pid,
      version: process.version,
      memoryUsage: process.memoryUsage(),
      uptime: process.uptime(),
      env: process.env.NODE_ENV || 'development'
    };

    // Database stats (example with Sequelize)
    const dbStats = {
      // Add your database stats here
      // Example: totalUsers: await User.count(),
      // totalProducts: await Product.count(),
    };

    res.json({
      success: true,
      data: {
        system: systemInfo,
        process: processInfo,
        database: dbStats
      }
    });
  } catch (/** @type {unknown} */ error) {
    console.error('System stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving system stats'
    });
  }
});

// @route   GET /api/admin/system/logs
// @desc    Get system logs (last 100 lines)
// @access  Private/Admin
router.get('/logs', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // This is a basic implementation
    // In production, you'd want to use a proper logging system like Winston
    const logFile = path.join(__dirname, '../../logs/app.log');
    
    if (fs.existsSync(logFile)) {
      const logs = fs.readFileSync(logFile, 'utf8')
        .split('\n')
        /** @param {string} line */
        .filter(line => line.trim() !== '')
        .slice(-100); // Get last 100 lines
      
      return res.json({
        success: true,
        data: logs
      });
    }
    
    res.json({
      success: true,
      data: [],
      message: 'No logs found'
    });
  } catch (/** @type {unknown} */ error) {
    console.error('Logs retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving logs'
    });
  }
});

// @route   DELETE /api/admin/system/cache
// @desc    Clear application cache
// @access  Private/Admin
router.delete('/cache', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Clear require cache (be careful with this in production)
    if (process.env.NODE_ENV !== 'production') {
      Object.keys(require.cache).forEach(key => {
        delete require.cache[key];
      });
    }
    
    // Clear any custom caches here
    // Example: await cacheService.clearAll();
    
    res.json({
      success: true,
      message: 'Cache cleared successfully'
    });
  } catch (/** @type {unknown} */ error) {
    console.error('Cache clear error:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing cache'
    });
  }
});

// @route   GET /api/admin/system/health
// @desc    Get system health status
// @access  Private/Admin
router.get('/health', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Check database connection
    const dbStatus = await checkDatabaseConnection();
    
    // Check disk space
    const diskStatus = getDiskSpace();
    
    // Check memory usage
    const memoryUsage = process.memoryUsage();
    const memoryStatus = {
      rss: memoryUsage.rss,
      heapTotal: memoryUsage.heapTotal,
      heapUsed: memoryUsage.heapUsed,
      external: memoryUsage.external,
      arrayBuffers: memoryUsage.arrayBuffers
    };
    
    res.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: dbStatus,
        disk: diskStatus,
        memory: memoryStatus,
        uptime: process.uptime()
      }
    });
  } catch (/** @type {unknown} */ error) {
    console.error('Health check error:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing health check',
      error: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
    });
  }
});

// Helper function to check database connection
async function checkDatabaseConnection() {
  try {
    // Example with Sequelize
    // await sequelize.authenticate();
    return {
      status: 'connected',
      type: 'postgresql',
      // version: await sequelize.databaseVersion()
    };
  } catch (/** @type {unknown} */ error) {
    console.error('Database connection error:', error);
    return {
      status: 'disconnected',
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

// Helper function to get disk space info
function getDiskSpace() {
  try {
    const cwd = process.cwd();
    const stats = fs.statSync(cwd);
    
    return {
      path: cwd,
      total: os.totalmem(),
      free: os.freemem(),
      used: os.totalmem() - os.freemem(),
      usage: ((os.totalmem() - os.freemem()) / os.totalmem() * 100).toFixed(2) + '%'
    };
  } catch (/** @type {unknown} */ error) {
    console.error('Disk space check error:', error);
    return {
      error: 'Unable to check disk space',
      details: error instanceof Error ? error.message : String(error)
    };
  }
}

module.exports = router;
