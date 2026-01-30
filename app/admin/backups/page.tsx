import dynamic from "next/dynamic"
import React from "react"

const BackupManager = dynamic(() => import("@/components/admin/backup-manager"), { ssr: false })

export default function Page() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Backups</h1>
      <BackupManager />
    </div>
  )
}
