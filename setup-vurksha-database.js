const { Client } = require('pg');

async function setupVurkshaDatabase() {
  console.log('🚀 Setting up Vurksha Database...\n');

  // Connect as superuser to create database and user
  const superClient = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: process.env.POSTGRES_SUPERUSER_PASSWORD || 'postgres', // Change this to your postgres password
    database: 'postgres'
  });

  try {
    await superClient.connect();
    console.log('✅ Connected to PostgreSQL as superuser');

    // Create user
    try {
      await superClient.query(`CREATE USER vurksha_user WITH PASSWORD 'vurksha_pass';`);
      console.log('✅ Created user: vurksha_user');
    } catch (error) {
      if (error.code === '42710') {
        console.log('ℹ️  User vurksha_user already exists');
      } else {
        throw error;
      }
    }

    // Create database
    try {
      await superClient.query(`CREATE DATABASE vurksha_db OWNER vurksha_user;`);
      console.log('✅ Created database: vurksha_db');
    } catch (error) {
      if (error.code === '42P04') {
        console.log('ℹ️  Database vurksha_db already exists');
      } else {
        throw error;
      }
    }

    // Grant privileges
    await superClient.query(`GRANT ALL PRIVILEGES ON DATABASE vurksha_db TO vurksha_user;`);
    console.log('✅ Granted privileges to vurksha_user');

    await superClient.end();

    // Connect to the new database to set schema privileges
    const dbClient = new Client({
      host: 'localhost',
      port: 5432,
      user: 'vurksha_user',
      password: 'vurksha_pass',
      database: 'vurksha_db'
    });

    await dbClient.connect();
    console.log('✅ Connected to vurksha_db as vurksha_user');

    // Grant schema privileges
    await dbClient.query(`GRANT ALL ON SCHEMA public TO vurksha_user;`);
    await dbClient.query(`GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO vurksha_user;`);
    await dbClient.query(`GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO vurksha_user;`);
    
    // Set default privileges for future objects
    await dbClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO vurksha_user;`);
    await dbClient.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO vurksha_user;`);
    
    console.log('✅ Set schema privileges for vurksha_user');

    await dbClient.end();

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\n📋 Database Connection Details:');
    console.log('   Database Name: vurksha_db');
    console.log('   Username: vurksha_user');
    console.log('   Password: vurksha_pass');
    console.log('   Host: localhost');
    console.log('   Port: 5432');
    console.log('   URL: postgresql://vurksha_user:vurksha_pass@localhost:5432/vurksha_db');

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('\n💡 Please ensure:');
    console.log('   1. PostgreSQL is running on localhost:5432');
    console.log('   2. You have superuser access (postgres user)');
    console.log('   3. Update POSTGRES_SUPERUSER_PASSWORD in this script if needed');
    process.exit(1);
  }
}

// Run the setup
setupVurkshaDatabase();
