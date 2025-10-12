#!/usr/bin/env node

/**
 * Supabase UUID Extension Setup
 * Run this script to enable UUID extensions in your Supabase database
 */

require('dotenv').config();
const { Sequelize } = require('sequelize');

async function setupUUIDExtensions() {
  console.log('🔧 Setting up Supabase UUID Extensions');
  console.log('=====================================');

  if (!process.env.DATABASE_URL) {
    console.error('❌ DATABASE_URL environment variable is required');
    console.error('Please set your Supabase connection string in .env file');
    process.exit(1);
  }

  const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: console.log,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });

  try {
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Connected to Supabase database');

    // Enable UUID extensions
    console.log('\n📦 Enabling UUID extensions...');

    // Enable uuid-ossp extension (for UUID generation functions)
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    console.log('✅ uuid-ossp extension enabled');

    // Enable pgcrypto extension (for cryptographic functions including gen_random_uuid)
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
    console.log('✅ pgcrypto extension enabled');

    // Verify extensions are available
    console.log('\n🔍 Verifying extensions...');
    const [extensions] = await sequelize.query(
      "SELECT name FROM pg_extension WHERE name IN ('uuid-ossp', 'pgcrypto');"
    );

    console.log('📋 Available extensions:');
    extensions.forEach(ext => {
      console.log(`   ✅ ${ext.name}`);
    });

    // Test UUID generation
    console.log('\n🧪 Testing UUID generation...');
    const [testResult] = await sequelize.query('SELECT uuid_generate_v4() as uuid;');
    console.log(`✅ UUID generation test: ${testResult[0].uuid}`);

    await sequelize.close();

    console.log('\n🎉 UUID extensions setup completed successfully!');
    console.log('✅ Your Supabase database is ready for UUID support');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    process.exit(1);
  }
}

// Run the setup
setupUUIDExtensions();
