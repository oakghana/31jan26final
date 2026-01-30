"use client"

import { DashboardLayout } from "@/components/dashboard/dashboard-layout"
import { LeaveStatusDialog } from "@/components/attendance/leave-status-dialog"

export default function LeaveNotificationPage() {
  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto mt-8">
        <h1 className="text-2xl font-bold mb-4">Leave Notification</h1>
        <p className="mb-6 text-muted-foreground">Use this form to notify the system when you will be on leave or sick leave. Your supervisor and HR will be notified automatically.</p>
        <LeaveStatusDialog currentStatus="active" onStatusChange={() => {}} />
      </div>
    </DashboardLayout>
  )
}
