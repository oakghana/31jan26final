import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function enforcePasswordExpiry(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    return null
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
      },
    },
    global: { fetch: (url, options) => fetch(url, { ...options, signal: undefined }) },
  })

  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role, password_expiry")
      .eq("id", user.id)
      .single()

    if (profile && profile.role === "staff" && profile.password_expiry && new Date(profile.password_expiry) < new Date()) {
      const url = request.nextUrl.clone()
      url.pathname = "/auth/force-password-change"
      return NextResponse.redirect(url)
    }
  } catch (e) {
    // fail silently
  }
  return null
}
