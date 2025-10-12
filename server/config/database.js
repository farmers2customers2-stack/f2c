const Sequelize = require('sequelize');
const path = require('path');

// Determine environment and database
const isProduction = process.env.NODE_ENV === 'production';
const dialect = isProduction ? 'postgres' : 'sqlite';

let sequelize;

if (isProduction) {
  // PostgreSQL configuration for production
  sequelize = new Sequelize(
    process.env.DB_NAME || 'freshmart',
    process.env.DB_USER || 'myuser',
    process.env.DB_PASSWORD || 'mypassword',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      define: {
        timestamps: true,
        underscored: false,
        freezeTableName: false,
      },
    }
  );
} else {
  // SQLite configuration for development
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../data/freshmart_dev.db'),
    logging: console.log, // Enable logging for development
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: false,
    },
  });
}

// Connection function with error handling
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ ${dialect === 'sqlite' ? 'SQLite' : 'PostgreSQL'} connected successfully`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`❌ ${dialect === 'sqlite' ? 'SQLite' : 'PostgreSQL'} connection failed:`, errorMessage);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
