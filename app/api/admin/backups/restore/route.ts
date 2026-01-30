import { NextResponse } from "next/server"
import { backupService } from "@/lib/backup-service"
import fs from "fs"
import path from "path"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))

    const dryRun = !!body.dryRun
    const ordered = body.ordered !== false // default true

    // If a backupId is provided, attempt to load from disk backups folder
    if (body.backupId) {
      const backupsDir = path.resolve(process.cwd(), "backups")
      const filePath = path.join(backupsDir, `${body.backupId}.json`)
      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ ok: false, error: "Backup file not found on disk" }, { status: 404 })
      }

      const raw = fs.readFileSync(filePath, "utf-8")
      const content = JSON.parse(raw)
      const res = await backupService.restoreBackupFromContent(content, { dryRun, ordered })
      return NextResponse.json({ ok: true, res })
    }

    // Otherwise accept backup JSON in the request body
    if (body.data && typeof body.data === "object") {
      const content = { metadata: body.metadata || {}, data: body.data }
      const res = await backupService.restoreBackupFromContent(content, { dryRun, ordered })
      return NextResponse.json({ ok: true, res })
    }

    return NextResponse.json({ ok: false, error: "Invalid restore payload" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as any).message || String(error) }, { status: 500 })
  }
}
