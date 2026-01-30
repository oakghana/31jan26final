import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase.from("user_profiles").select("role").eq("id", user.id).single()
    if (!profile || !["admin"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    const body = await request.json()
    const { regional_manager_id, region_id } = body
    if (!regional_manager_id || !region_id) {
      return NextResponse.json({ error: "regional_manager_id and region_id required" }, { status: 400 })
    }

    // Get districts for region
    const { data: districts } = await supabase.from("districts").select("id").eq("region_id", region_id)
    const districtIds = (districts || []).map((d: any) => d.id)

    if (districtIds.length === 0) {
      return NextResponse.json({ success: true, inserted: 0, message: "No districts in region" })
    }

    // Get locations in those districts
    const { data: locations } = await supabase.from("geofence_locations").select("id").in("district_id", districtIds)
    const locationIds = (locations || []).map((l: any) => l.id)

    if (locationIds.length === 0) {
      return NextResponse.json({ success: true, inserted: 0, message: "No locations in region" })
    }

    // Check existing assignments to avoid duplicates
    const { data: existing } = await supabase
      .from("regional_manager_locations")
      .select("location_id")
      .eq("regional_manager_id", regional_manager_id)
      .in("location_id", locationIds)

    const existingIds = new Set((existing || []).map((e: any) => e.location_id))

    const toInsert = locationIds.filter((id: string) => !existingIds.has(id)).map((location_id: string) => ({
      regional_manager_id,
      location_id,
      assigned_by: user.id
    }))

    let insertedCount = 0
    if (toInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase.from("regional_manager_locations").insert(toInsert).select()
      if (insertError) {
        console.error("Failed to insert regional manager locations:", insertError)
        return NextResponse.json({ error: "Failed to assign locations" }, { status: 500 })
      }
      insertedCount = (inserted || []).length
    }

    return NextResponse.json({ success: true, inserted: insertedCount })
  } catch (error) {
    console.error("Error in assign-region-to-manager:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
