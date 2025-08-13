const pool = require('../config/database');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    const client = await pool.connect();
    console.log('✅ Database connection successful!');
    
    // Test if we can run a simple query
    const result = await client.query('SELECT NOW() as current_time');
    console.log('✅ Database query successful!');
    console.log('Current time:', result.rows[0].current_time);
    
    client.release();
    
    // Check if database exists and show tables
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('\n📊 Current tables in database:');
    if (tablesResult.rows.length === 0) {
      console.log('   No tables found - database is empty');
    } else {
      tablesResult.rows.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('\n🔧 Please check:');
    console.error('1. PostgreSQL is running');
    console.error('2. Database exists');
    console.error('3. Credentials in .env file are correct');
    console.error('4. User has proper permissions');
    process.exit(1);
  }
}

testConnection();