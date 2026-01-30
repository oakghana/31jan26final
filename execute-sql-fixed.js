const { Client } = require('pg');
require('dotenv').config({ path: '.env.local' });

const client = new Client({
  connectionString: process.env.POSTGRES_URL_NON_POOLING,
  ssl: {
    rejectUnauthorized: false,
    // Allow self-signed certificates
    checkServerIdentity: () => undefined
  }
});

async function runSQL() {
  try {
    console.log('Connecting to database...');
    await client.connect();
    console.log('Connected successfully!');

    const fs = require('fs');
    const path = require('path');
    const sqlPath = path.join(process.cwd(), 'scripts', '028_create_regional_manager_locations.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Executing SQL...');
    await client.query(sql);
    console.log('✅ SQL executed successfully!');

    // Verify table creation
    const result = await client.query("SELECT table_name FROM information_schema.tables WHERE table_name = 'regional_manager_locations'");
    if (result.rows.length > 0) {
      console.log('✅ Table regional_manager_locations created successfully!');
    } else {
      console.log('❌ Table creation verification failed');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.end();
  }
}

runSQL();