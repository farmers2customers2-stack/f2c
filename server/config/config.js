require('dotenv').config();
const path = require('path');

/**
 * Database configuration for different environments
 * - Development: SQLite (local file-based)
 * - Test: SQLite (in-memory)
 * - Production: PostgreSQL (Supabase)
 */
module.exports = {
  development: {
    dialect: 'sqlite',
    storage: path.join(__dirname, '../data/freshmart_dev.db'),
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    // SQLite specific settings
    define: {
      freezeTableName: true,
      timestamps: true,
      underscored: true
    },
    // SQLite doesn't support connection pooling
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },

  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
    // In-memory DB for testing
    define: {
      freezeTableName: true,
      timestamps: true,
      underscored: true
    }
  },

  production: {
    use_env_variable: 'DATABASE_URL',
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    // PostgreSQL specific settings
    define: {
      freezeTableName: true,
      timestamps: true,
      underscored: true,
      // For UUID support
      // This requires the 'uuid-ossp' extension in PostgreSQL
      // Run: CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      // in your Supabase SQL editor
      uuidExtension: 'pgcrypto'
    },
    // Connection pool settings for production
    pool: {
      max: 20,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    // SSL configuration for production
    dialectOptions: process.env.NODE_ENV === 'production' ? {
      ssl: {
        require: true,
        rejectUnauthorized: false // For self-signed certificates
      },
      // Optimize for production
      statement_timeout: 10000,
      idle_in_transaction_session_timeout: 10000
    } : {}
  }
};

// Log database configuration in development
if (process.env.NODE_ENV === 'development') {
  const env = process.env.NODE_ENV || 'development';
  const config = module.exports[env];
  console.log(`📊 Database Config (${env}):`, {
    dialect: config.dialect,
    database: config.dialect === 'postgres' ? 'PostgreSQL (Supabase)' : config.storage,
    logging: config.logging ? 'enabled' : 'disabled'
  });
}
