import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function executeSQL() {
  try {
    console.log('Reading SQL file...')
    const sqlPath = path.join(process.cwd(), 'scripts', '028_create_regional_manager_locations.sql')
    const sql = fs.readFileSync(sqlPath, 'utf8')

    console.log('Executing SQL...')
    const { data, error } = await supabase.rpc('exec_sql', { sql })

    if (error) {
      console.error('Error executing SQL:', error)
      return
    }

    console.log('SQL executed successfully!')
    console.log('Result:', data)
  } catch (error) {
    console.error('Failed to execute SQL:', error)
  }
}

executeSQL()