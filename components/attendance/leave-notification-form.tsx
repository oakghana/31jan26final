"use client";

import { useState } from "react";
import { LeaveStatusDialog } from "@/components/attendance/leave-status-dialog";

export function LeaveNotificationForm() {
  const [currentStatus, setCurrentStatus] = useState("active");

  const handleStatusChange = () => {
    // This could be used to update the current status if needed
    // For now, we'll just keep it as active since this is a notification form
  };

  return (
    <LeaveStatusDialog currentStatus={currentStatus} onStatusChange={handleStatusChange} />
  );
}