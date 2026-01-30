import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "./sidebar"
import { OfflineIndicator } from "@/components/ui/offline-indicator"
import { PWAUpdateNotification } from "@/components/ui/pwa-update-notification"

interface DashboardLayoutProps {
  children: React.ReactNode
}

// Expose as `any` so pages can use the async server component in JSX
export const DashboardLayout: any = async ({ children }: DashboardLayoutProps) => {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile with department info
  const { data: profile } = await supabase
    .from("user_profiles")
    .select(`
      *,
      departments (
        name,
        code
      )
    `)
    .eq("id", data.user.id)
    .single()

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-950 via-green-900 to-black">
      <Sidebar user={{ ...data.user, email: data.user.email || "" }} profile={profile} />
      <div className="lg:pl-64">
        <div className="sticky top-0 z-30 bg-green-950/95 border-b border-green-900/60">
          {/* Theme toggle in header */}
          {require("./dashboard-header").DashboardHeader()}
        </div>
        <main className="p-4 sm:p-6 lg:p-8 xl:p-12 max-w-7xl mx-auto">
          <div className="relative">
            {children}
          </div>
        </main>
      </div>

      <PWAUpdateNotification />
      <OfflineIndicator />
    </div>
  )
}

export default DashboardLayout
