const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Database configuration
const sequelize = new Sequelize(
  process.env.DB_NAME || 'freshmart_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
    dialect: 'postgres',
    logging: console.log,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: false
    }
  }
);

async function testConnection() {
  try {
    console.log('🔍 Attempting to connect to the database...');
    console.log(`📌 Connection details: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'freshmart_db'}`);
    
    // Test the connection
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
    
    // Get database version
    const [results] = await sequelize.query('SELECT version();');
    console.log('📊 Database version:', results[0].version);
    
    // List all tables
    const [tables] = await sequelize.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
    );
    console.log('📋 Database tables:');
    console.table(tables.map(t => t.table_name));
    
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    console.error('Error details:', error);
    
    // Provide troubleshooting steps
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Make sure PostgreSQL is running');
    console.log('2. Check your database credentials in .env file');
    console.log('3. Verify that the database exists and is accessible');
    console.log('4. Check if the database user has proper permissions');
    console.log('5. Ensure the database server is accepting connections');
  } finally {
    // Close the connection
    await sequelize.close();
    process.exit();
  }
}

testConnection();
