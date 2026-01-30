import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check user role. Admins can fetch any manager assignments; regional
    // managers should be able to fetch their own assignments (without needing
    // to pass a regional_manager_id param). Other roles are forbidden.
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (!profile || !["admin", "regional_manager"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    let regionalManagerId = searchParams.get("regional_manager_id")

    // If caller is a regional manager and didn't provide an id, default to their own
    if (!regionalManagerId && profile.role === "regional_manager") {
      regionalManagerId = user.id
    }

    if (!regionalManagerId) {
      return NextResponse.json({ error: "Regional manager ID is required" }, { status: 400 })
    }

    // Get regional manager's assigned locations
    const { data: assignments, error } = await supabase
      .from("regional_manager_locations")
      .select(`
        id,
        location_id,
        assigned_at,
        is_active,
        geofence_locations (
          id,
          name,
          address,
          district_id,
          districts (
            id,
            name
          )
        )
      `)
      .eq("regional_manager_id", regionalManagerId)
      .order("assigned_at", { ascending: false })

    if (error) {
      console.error("Error fetching regional manager locations:", error)
      return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data: assignments || []
    })

  } catch (error) {
    console.error("Error in regional manager locations API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (!profile || !["admin"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    const body = await request.json()
    const { regional_manager_id, location_id } = body

    if (!regional_manager_id || !location_id) {
      return NextResponse.json({ error: "Regional manager ID and location ID are required" }, { status: 400 })
    }

    // Check if assignment already exists
    const { data: existing } = await supabase
      .from("regional_manager_locations")
      .select("id")
      .eq("regional_manager_id", regional_manager_id)
      .eq("location_id", location_id)
      .single()

    if (existing) {
      return NextResponse.json({ error: "Assignment already exists" }, { status: 400 })
    }

    // Create assignment
    const { data, error } = await supabase
      .from("regional_manager_locations")
      .insert({
        regional_manager_id,
        location_id,
        assigned_by: user.id
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating assignment:", error)
      return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data
    })

  } catch (error) {
    console.error("Error in regional manager locations API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (!profile || !["admin"].includes(profile.role)) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const assignmentId = searchParams.get("assignment_id")

    if (!assignmentId) {
      return NextResponse.json({ error: "Assignment ID is required" }, { status: 400 })
    }

    // Delete assignment
    const { error } = await supabase
      .from("regional_manager_locations")
      .delete()
      .eq("id", assignmentId)

    if (error) {
      console.error("Error deleting assignment:", error)
      return NextResponse.json({ error: "Failed to delete assignment" }, { status: 500 })
    }

    return NextResponse.json({
      success: true
    })

  } catch (error) {
    console.error("Error in regional manager locations API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}