import React from "react";

export function Calendar({ selected, onSelect, initialFocus, mode, ...props }) {
  // Handle different date formats
  const getDateValue = () => {
    if (!selected) return "";
    if (typeof selected === "string") return selected;
    if (selected instanceof Date) return selected.toISOString().split("T")[0];
    return "";
  };

  const handleChange = (e) => {
    if (onSelect) {
      const date = new Date(e.target.value);
      onSelect(date);
    }
  };

  return (
    <input
      type="date"
      value={getDateValue()}
      onChange={handleChange}
      autoFocus={initialFocus}
      {...props}
    />
  );
}
