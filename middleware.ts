import { updateSession } from "@/lib/supabase/middleware"
import { enforcePasswordExpiry } from "@/lib/supabase/password-expiry-middleware"
import type { NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  // First, update session as before
  const sessionResponse = await updateSession(request)
  // Enforce password expiry for staff
  const expiryResponse = await enforcePasswordExpiry(request)
  // If expiryResponse is a redirect, return it
  if (expiryResponse) return expiryResponse
  return sessionResponse
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
