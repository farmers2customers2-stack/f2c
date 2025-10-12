const { sequelize } = require('./config/database');
const fs = require('fs');
const path = require('path');

async function checkDatabase() {
  try {
    console.log('🔍 Checking database configuration...');
    
    // Ensure data directory exists
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      console.log('📂 Creating data directory...');
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // Check database file
    const dbPath = path.join(dataDir, 'freshmart_dev.db');
    const dbExists = fs.existsSync(dbPath);
    
    console.log(`📊 Database file: ${dbPath}`);
    console.log(`🔍 Database exists: ${dbExists ? '✅ Yes' : '❌ No'}`);
    
    // Test database connection
    console.log('🔌 Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful!');
    
    // Sync models
    console.log('🔄 Syncing database models...');
    await sequelize.sync({ force: false });
    console.log('✅ Database models synced!');
    
  } catch (error) {
    console.error('❌ Database check failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

checkDatabase();
