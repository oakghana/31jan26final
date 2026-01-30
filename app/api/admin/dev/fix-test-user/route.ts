import { type NextRequest, NextResponse } from "next/server"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"

// Dev-only helper to set a test user's role and assign locations.
// Protect by setting DEV_FIX_TOKEN in .env.local and calling with header `x-dev-fix: <token>`.

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("x-dev-fix")
    const expected = process.env.DEV_FIX_TOKEN

    if (!expected || token !== expected) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json().catch(() => ({}))
    const email = (body?.email as string) || "test@qccgh.com"
    const regionName = (body?.regionName as string) || "Eastern"

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({ error: "Missing Supabase admin credentials" }, { status: 500 })
    }

    const admin = createSupabaseClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Find auth user by email
    const { data: usersList } = await admin.auth.admin.listUsers()
    const authUser = usersList.users.find((u: any) => u.email && u.email.toLowerCase() === email.toLowerCase())

    if (!authUser) {
      return NextResponse.json({ error: `User with email ${email} not found in auth.` }, { status: 404 })
    }

    const userId = authUser.id

    // Upsert profile role -> regional_manager and clear department
    const { error: upsertErr } = await admin
      .from("user_profiles")
      .upsert({ id: userId, role: "regional_manager", department_id: null }, { onConflict: ["id"] })

    if (upsertErr) {
      console.error("Failed to upsert profile:", upsertErr)
      return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
    }

    // Find region(s) matching regionName
    const { data: regions } = await admin.from("regions").select("id,name").ilike("name", `%${regionName}%`).limit(10)

    // If no regions found, fallback to all locations
    let locationIds: string[] = []

    if (regions && regions.length > 0) {
      const regionIds = regions.map((r: any) => r.id)
      const { data: locs } = await admin.from("geofence_locations").select("id").in("region_id", regionIds)
      locationIds = locs.map((l: any) => l.id)
    } else {
      const { data: locs } = await admin.from("geofence_locations").select("id").limit(200)
      locationIds = locs.map((l: any) => l.id)
    }

    // Insert assignments (avoid duplicates)
    for (const locId of locationIds) {
      await admin
        .from("regional_manager_locations")
        .upsert({ regional_manager_id: userId, location_id: locId, is_active: true }, { onConflict: ["regional_manager_id", "location_id"] })
    }

    return NextResponse.json({ success: true, message: `Promoted ${email} to regional_manager and assigned ${locationIds.length} locations.` })
  } catch (error) {
    console.error("Dev fix error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
