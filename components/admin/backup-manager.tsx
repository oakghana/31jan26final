"use client"
import React, { useState, useEffect } from "react"

export default function BackupManager() {
  const [backups, setBackups] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function loadBackups() {
    setLoading(true)
    try {
      const res = await fetch("/api/admin/backups")
      const json = await res.json()
      if (json.ok) setBackups(json.list || [])
      else setMessage(json.error || "Failed to load")
    } catch (err) {
      setMessage(String(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBackups()
  }, [])

  async function createBackup() {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/backups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frequency: "daily", retentionDays: 30, includeAuditLogs: true, notifyOnCompletion: false, adminEmails: [] }),
      })
      const json = await res.json()
      if (json.ok) {
        setMessage(`Backup created: ${json.result.backupId}`)
        loadBackups()
      } else setMessage(json.error || "Create failed")
    } catch (err) {
      setMessage(String(err))
    } finally {
      setLoading(false)
    }
  }

  async function restoreBackup(backupId: string, dryRun = true) {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch("/api/admin/backups/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupId, dryRun }),
      })
      const json = await res.json()
      if (json.ok) setMessage(`Restore result: ${JSON.stringify(json.res)}`)
      else setMessage(json.error || "Restore failed")
    } catch (err) {
      setMessage(String(err))
    } finally {
      setLoading(false)
    }
  }

  async function downloadBackup(backupId: string) {
    try {
      const res = await fetch(`/backups/${backupId}.json`)
      if (!res.ok) throw new Error("Not found")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${backupId}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setMessage(String(err))
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-bold mb-3">Backups</h2>
      <div className="flex gap-2 mb-4">
        <button onClick={createBackup} disabled={loading} className="btn">
          Create Backup
        </button>
        <button onClick={loadBackups} disabled={loading} className="btn">
          Refresh
        </button>
      </div>

      {message && <div className="mb-4 text-sm text-red-600">{message}</div>}

      <div>
        {loading && <div>Loading...</div>}
        {!loading && backups.length === 0 && <div>No backups found</div>}
        <ul className="space-y-2">
          {backups.map((b) => (
            <li key={b.id} className="p-2 border rounded">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{b.id}</div>
                  <div className="text-sm text-muted">{new Date(b.created_at).toLocaleString()}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => downloadBackup(b.id)} className="btn btn-sm">Download</button>
                  <button onClick={() => restoreBackup(b.id, true)} className="btn btn-sm">Dry Run Restore</button>
                  <button onClick={() => restoreBackup(b.id, false)} className="btn btn-sm">Restore</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
