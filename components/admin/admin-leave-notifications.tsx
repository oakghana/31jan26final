"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Tbody, Td, Th, Thead, Tr } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";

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
              <Thead>
                <Tr>
                  <Th>Name</Th>
                  <Th>Email</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th>Start Date</Th>
                  <Th>End Date</Th>
                  <Th>Reason</Th>
                  <Th>Document</Th>
                  <Th>Last Updated</Th>
                </Tr>
              </Thead>
              <Tbody>
                {leaveData.map((u) => (
                  <Tr key={u.id}>
                    <Td>{u.first_name} {u.last_name}</Td>
                    <Td>{u.email}</Td>
                    <Td><Badge>{u.role}</Badge></Td>
                    <Td>
                      <Badge variant={u.leave_status === "active" ? "default" : u.leave_status === "on_leave" ? "secondary" : "destructive"}>
                        {u.leave_status?.replace("_", " ") || "-"}
                      </Badge>
                    </Td>
                    <Td>{u.leave_start_date || "-"}</Td>
                    <Td>{u.leave_end_date || "-"}</Td>
                    <Td>{u.leave_reason || "-"}</Td>
                    <Td>
                      {u.leave_document_url ? (
                        <a href={u.leave_document_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View</a>
                      ) : "-"}
                    </Td>
                    <Td>{u.updated_at ? new Date(u.updated_at).toLocaleString() : "-"}</Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
