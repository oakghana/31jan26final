require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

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

async function executeSQL() {
  try {
    // First, let's test the connection
    const { data: testData, error: testError } = await supabase
      .from('user_profiles')
      .select('count')
      .limit(1);

    if (testError) {
      console.error('Connection test failed:', testError);
      return;
    }

    console.log('✅ Supabase connection successful!');

    const sqlPath = path.join(process.cwd(), 'scripts', '028_create_regional_manager_locations.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');

    // Clean the SQL by removing comments
    const cleanSQL = sqlContent
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .trim();

    // Split into individual statements
    const statements = cleanSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);

    console.log(`Executing ${statements.length} SQL statements...`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);

        try {
          // Try to execute via direct SQL API
          const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${serviceRoleKey}`,
              'apikey': serviceRoleKey
            },
            body: JSON.stringify({ sql: statement + ';' })
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Statement ${i + 1} failed:`, errorText);
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.error(`Statement ${i + 1} error:`, err.message);
        }

        // Add a small delay between statements
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    console.log('SQL execution completed!');

    // Test if table was created
    setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .from('regional_manager_locations')
          .select('*')
          .limit(1);

        if (error) {
          console.log('Table creation verification:', error.message);
        } else {
          console.log('✅ Regional manager locations table created successfully!');
        }
      } catch (err) {
        console.log('Verification error:', err.message);
      }
    }, 3000);

  } catch (error) {
    console.error('Failed to execute SQL:', error);
  }
}

executeSQL();