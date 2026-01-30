import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase.from("user_profiles").select("role").eq("id", user.id).single()
    if (!profile || !["admin", "it-admin", "department_head", "regional_manager"].includes(profile.role)) {
      return NextResponse.json({ success: false, error: "Insufficient permissions" }, { status: 403 })
    }

    const { data: regions, error } = await supabase.from("regions").select("id, name, code").order("name")
    if (error) {
      console.error("Failed to fetch regions:", error)
      return NextResponse.json({ success: true, data: [] })
    }

    return NextResponse.json({ success: true, data: regions || [] })
  } catch (error) {
    console.error("Regions API error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
