import { NextResponse } from "next/server"
import { backupService } from "@/lib/backup-service"

export async function GET() {
  try {
    const list = await backupService.getBackupHistory(50)
    return NextResponse.json({ ok: true, list })
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as any).message || String(error) }, { status: 500 })
  }
}
