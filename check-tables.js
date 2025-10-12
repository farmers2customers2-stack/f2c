const { Sequelize } = require('sequelize');
const config = require('./config/config.json').development;

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: 'postgres',
    logging: false
  }
);

async function checkTables() {
  try {
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('✅ Database tables:');
    console.table(results.map(r => ({ 'Table Name': r.table_name })));
    
    if (results.some(t => t.table_name === 'Users')) {
      const [columns] = await sequelize.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'Users'
      `);
      console.log('\n📋 Users table columns:');
      console.table(columns);
    }
  } catch (error) {
    console.error('❌ Error checking tables:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkTables();