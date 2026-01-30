import { NextResponse } from "next/server"
import { backupService } from "@/lib/backup-service"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))

    const config = {
      frequency: body.frequency || "daily",
      retentionDays: typeof body.retentionDays === "number" ? body.retentionDays : 30,
      includeAuditLogs: !!body.includeAuditLogs,
      notifyOnCompletion: !!body.notifyOnCompletion,
      adminEmails: Array.isArray(body.adminEmails) ? body.adminEmails : [],
    }

    const result = await backupService.createBackup(config)

    return NextResponse.json({ ok: true, result })
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as any).message || String(error) }, { status: 500 })
  }
}
