import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

// GET /api/admin/leave-status
export async function GET() {
  try {
    const supabase = await createClient()

    // Auth: Only admin, it-admin, department_head, regional_manager
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase.from("user_profiles").select("role").eq("id", user.id).single()
    if (!profile || !["admin", "it-admin", "department_head", "regional_manager"].includes(profile.role)) {
      return NextResponse.json({ success: false, error: "Insufficient permissions" }, { status: 403 })
    }

    // Fetch all users' leave status and related info
    const { data: users, error } = await supabase
      .from("user_profiles")
      .select("id, first_name, last_name, email, role, department_id, leave_status, leave_start_date, leave_end_date, leave_reason, leave_document_url, updated_at")
      .order("updated_at", { ascending: false })

    if (error) {
      console.error("Failed to fetch leave notifications:", error)
      return NextResponse.json({ success: false, data: [] })
    }

    return NextResponse.json({ success: true, data: users || [] })
  } catch (error) {
    console.error("Admin Leave Status API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
