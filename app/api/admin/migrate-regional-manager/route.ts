import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function POST(request: NextRequest) {
  try {
    console.log("[MIGRATION] Starting regional manager locations table creation")

    // Only allow admins to run migrations
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { data: profile } = await supabase.from("user_profiles").select("role").eq("id", user.id).single()

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    // Read the SQL file
    const sqlPath = path.join(process.cwd(), "scripts", "028_create_regional_manager_locations.sql")
    const sql = fs.readFileSync(sqlPath, "utf8")

    // Create admin client with service role key
    const { createClient: createAdminClient } = await import("@supabase/supabase-js")
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ error: "Missing Supabase admin credentials" }, { status: 500 })
    }

    const adminSupabase = createAdminClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // Execute the SQL using the admin client
    // Since we can't execute raw SQL directly, we'll use individual operations
    console.log("[MIGRATION] Creating regional_manager_locations table...")

    // Check if table already exists
    const { data: existingTable } = await adminSupabase
      .from("information_schema.tables")
      .select("table_name")
      .eq("table_name", "regional_manager_locations")
      .eq("table_schema", "public")

    if (existingTable && existingTable.length > 0) {
      console.log("[MIGRATION] Table already exists, skipping creation")
      return NextResponse.json({
        success: true,
        message: "Regional manager locations table already exists"
      })
    }

    // For now, let's create a simple test to verify the connection works
    const { data: testData, error: testError } = await adminSupabase
      .from("user_profiles")
      .select("id")
      .limit(1)

    if (testError) {
      console.error("[MIGRATION] Connection test failed:", testError)
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 })
    }

    console.log("[MIGRATION] Database connection successful")

    // Since we can't execute raw DDL SQL through the client, we'll need to use the Supabase dashboard
    // or CLI. For now, let's return instructions.
    return NextResponse.json({
      success: false,
      message: "Please execute the SQL script manually in Supabase SQL Editor",
      sql: sql,
      instructions: "Go to Supabase Dashboard > SQL Editor > paste and run the SQL script"
    })

  } catch (error) {
    console.error("[MIGRATION] Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}