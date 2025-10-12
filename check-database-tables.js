const { Client } = require('pg');

async function checkDatabaseTables() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'vurksha_db',
    user: 'vurksha_user',
    password: 'vurksha_pass'
  });

  try {
    await client.connect();
    console.log('✅ Connected to vurksha_db database successfully!');
    
    // Get all tables in the database
    const tablesQuery = `
      SELECT table_name, table_type 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    
    const tablesResult = await client.query(tablesQuery);
    
    console.log('\n📊 DATABASE TABLES:');
    console.log('==================');
    
    if (tablesResult.rows.length === 0) {
      console.log('No tables found in the database.');
      return;
    }
    
    for (const table of tablesResult.rows) {
      console.log(`📋 ${table.table_name} (${table.table_type})`);
      
      // Get column information for each table
      const columnsQuery = `
        SELECT 
          column_name, 
          data_type, 
          is_nullable, 
          column_default,
          character_maximum_length
        FROM information_schema.columns 
        WHERE table_name = $1 
        AND table_schema = 'public'
        ORDER BY ordinal_position;
      `;
      
      const columnsResult = await client.query(columnsQuery, [table.table_name]);
      
      console.log('   Columns:');
      columnsResult.rows.forEach(col => {
        const nullable = col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
        const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
        const defaultVal = col.column_default ? ` DEFAULT ${col.column_default}` : '';
        console.log(`   - ${col.column_name}: ${col.data_type}${length} ${nullable}${defaultVal}`);
      });
      
      // Get row count for each table
      try {
        const countResult = await client.query(`SELECT COUNT(*) as count FROM "${table.table_name}"`);
        console.log(`   📊 Rows: ${countResult.rows[0].count}`);
      } catch (error) {
        console.log(`   📊 Rows: Unable to count (${error.message})`);
      }
      
      console.log('');
    }
    
    // Check for indexes
    const indexesQuery = `
      SELECT 
        schemaname,
        tablename,
        indexname,
        indexdef
      FROM pg_indexes 
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `;
    
    const indexesResult = await client.query(indexesQuery);
    
    if (indexesResult.rows.length > 0) {
      console.log('🔍 DATABASE INDEXES:');
      console.log('===================');
      
      let currentTable = '';
      indexesResult.rows.forEach(index => {
        if (index.tablename !== currentTable) {
          currentTable = index.tablename;
          console.log(`\n📋 ${index.tablename}:`);
        }
        console.log(`   - ${index.indexname}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error connecting to database:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Troubleshooting:');
      console.log('1. Make sure PostgreSQL is running');
      console.log('2. Check if the database "vurksha_db" exists');
      console.log('3. Verify the user "vurksha_user" has access');
      console.log('4. Confirm the password "vurksha_pass" is correct');
    }
  } finally {
    await client.end();
  }
}

// Run the check
checkDatabaseTables().catch(console.error);
