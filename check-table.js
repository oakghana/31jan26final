require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('Connecting to Supabase...');

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function createTable() {
  try {
    // Test connection first
    const { data: testData, error: testError } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1);

    if (testError) {
      console.error('Connection test failed:', testError);
      return;
    }

    console.log('✅ Supabase connection successful!');

    // Try to create the table by inserting a dummy record (this will fail if table doesn't exist, but we can catch it)
    console.log('Checking if regional_manager_locations table exists...');

    const { error: checkError } = await supabase
      .from('regional_manager_locations')
      .select('*')
      .limit(1);

    if (checkError && checkError.message.includes('does not exist')) {
      console.log('Table does not exist, attempting to create via SQL...');

      // Since direct SQL execution is problematic, let's try a different approach
      // We'll create the table using the Supabase dashboard SQL editor or provide instructions

      console.log('\n❌ Cannot create table programmatically.');
      console.log('\n📋 MANUAL STEP REQUIRED:');
      console.log('1. Go to your Supabase Dashboard: https://supabase.com/dashboard');
      console.log('2. Select your project');
      console.log('3. Go to SQL Editor');
      console.log('4. Copy and paste the following SQL:');

      const fs = require('fs');
      const path = require('path');
      const sqlPath = path.join(process.cwd(), 'scripts', '028_create_regional_manager_locations.sql');
      const sql = fs.readFileSync(sqlPath, 'utf8');

      console.log('\n--- SQL TO EXECUTE ---');
      console.log(sql);
      console.log('--- END SQL ---');

      console.log('\n5. Click "Run" to execute the SQL');
      console.log('6. The regional_manager_locations table should be created');

    } else if (checkError) {
      console.log('Unexpected error checking table:', checkError);
    } else {
      console.log('✅ Table regional_manager_locations already exists!');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

createTable();