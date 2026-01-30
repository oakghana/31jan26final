import React from "react";

export function Calendar({ selected, onSelect, initialFocus, mode, ...props }) {
  // Minimal placeholder: just a date input
  return (
    <input
      type="date"
      value={selected ? (typeof selected === "string" ? selected : selected.toISOString().split("T")[0]) : ""}
      onChange={e => onSelect && onSelect(new Date(e.target.value))}
      {...props}
    />
  );
}
