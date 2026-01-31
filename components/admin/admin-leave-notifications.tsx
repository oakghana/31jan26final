"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLeaveNotifications() {
  const [leaveData, setLeaveData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLeaveData() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/leave-status");
        const json = await res.json();
        if (!json.success) throw new Error(json.error || "Failed to fetch");
        setLeaveData(json.data);
      } catch (err) {
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    fetchLeaveData();
  }, []);

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>All Leave Notifications</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2"><Loader2 className="animate-spin" /> Loading...</div>
        ) : error ? (
          <div className="text-destructive">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaveData.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.first_name} {u.last_name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell><Badge>{u.role}</Badge></TableCell>
                    <TableCell>
                      <Badge variant={u.leave_status === "active" ? "default" : u.leave_status === "on_leave" ? "secondary" : "destructive"}>
                        {u.leave_status?.replace("_", " ") || "-"}
                      </Badge>
                    </TableCell>
                    <TableCell>{u.leave_start_date || "-"}</TableCell>
                    <TableCell>{u.leave_end_date || "-"}</TableCell>
                    <TableCell>{u.leave_reason || "-"}</TableCell>
                    <TableCell>
                      {u.leave_document_url ? (
                        <a href={u.leave_document_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                      ) : "-"}
                    </TableCell>
                    <TableCell>{u.updated_at ? new Date(u.updated_at).toLocaleString() : "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
