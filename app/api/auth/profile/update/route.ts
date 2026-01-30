import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const { first_name, last_name, profile_image_url } = body

    const updates: any = {}
    if (typeof first_name === "string") updates.first_name = first_name
    if (typeof last_name === "string") updates.last_name = last_name
    if (typeof profile_image_url === "string") updates.profile_image_url = profile_image_url

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, error: "No updates provided" }, { status: 400 })
    }

    const { error: updateError } = await supabase.from("user_profiles").update(updates).eq("id", user.id)

    if (updateError) {
      console.error("Profile update error:", updateError)
      return NextResponse.json({ success: false, error: "Failed to update profile" }, { status: 500 })
    }

    await supabase.from("audit_logs").insert({ user_id: user.id, action: "update_profile", table_name: "user_profiles", details: updates })

    return NextResponse.json({ success: true, message: "Profile updated" })
  } catch (error) {
    console.error("Profile update exception:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
