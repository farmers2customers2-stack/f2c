// server/utils/logger.js
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../logs');

class Logger {
  constructor() {
    // Create logs directory if it doesn't exist
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
  }

  debug(message, data = {}) {
    const logEntry = {
      level: 'DEBUG',
      message,
      data,
      timestamp: new Date().toISOString()
    };
    console.log(`[${logEntry.timestamp}] DEBUG: ${message}`, data);
  }

  info(message, data = {}) {
    const logEntry = {
      level: 'INFO',
      message,
      data,
      timestamp: new Date().toISOString()
    };
    console.log(`[${logEntry.timestamp}] INFO: ${message}`, data);
  }

  error(message, data = {}) {
    const logEntry = {
      level: 'ERROR',
      message,
      data,
      timestamp: new Date().toISOString()
    };
    console.error(`[${logEntry.timestamp}] ERROR: ${message}`, data);
  }

  warn(message, data = {}) {
    const logEntry = {
      level: 'WARN',
      message,
      data,
      timestamp: new Date().toISOString()
    };
    console.warn(`[${logEntry.timestamp}] WARN: ${message}`, data);
  }
}

module.exports = new Logger();
