import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { ProfileClient } from "@/components/profile/profile-client"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function ForcePasswordChangePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }
  // Optionally, show a warning or force the password change UI
  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto mt-12 p-6 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-2 text-destructive">Password Expired</h1>
        <p className="mb-6 text-muted-foreground">
          Your password has expired. For security, you must set a new password to continue using your account.
        </p>
        <ProfileClient forcePasswordChange />
      </div>
    </DashboardLayout>
  )
}
