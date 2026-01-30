import React from "react";

export function Popover({ children, ...props }) {
  return <div {...props}>{children}</div>;
}

export function PopoverTrigger({ children, asChild, ...props }) {
  // If asChild is true, we should render the children directly with props
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, props);
  }
  return <span {...props}>{children}</span>;
}

export function PopoverContent({ children, className, ...props }) {
  return (
    <div
      style={{
        border: "1px solid #ccc",
        background: "#fff",
        padding: 8,
        borderRadius: 4,
        zIndex: 1000,
        position: "absolute",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
      }}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
}
