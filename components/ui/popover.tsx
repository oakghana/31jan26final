import React from "react";

export function Popover({ children, ...props }) {
  return <div {...props}>{children}</div>;
}

export function PopoverTrigger({ children, ...props }) {
  return <span {...props}>{children}</span>;
}

export function PopoverContent({ children, ...props }) {
  return <div style={{ border: "1px solid #ccc", background: "#fff", padding: 8, borderRadius: 4, zIndex: 1000, position: "absolute" }} {...props}>{children}</div>;
}
