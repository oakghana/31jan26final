import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "./sidebar"
import { OfflineIndicator } from "@/components/ui/offline-indicator"
import { PWAUpdateNotification } from "@/components/ui/pwa-update-notification"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export async function DashboardLayout({ children }: DashboardLayoutProps) {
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-purple-100/80 to-purple-200/60">
      <Sidebar user={data.user} profile={profile} />
      <div className="lg:pl-64">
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
