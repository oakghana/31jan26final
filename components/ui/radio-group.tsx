import React from "react";

export function RadioGroup({ value, onValueChange, children, ...props }) {
  return (
    <div role="radiogroup" {...props}>
      {React.Children.map(children, child =>
        React.isValidElement(child)
          ? React.cloneElement(child, { checked: child.props.value === value, onChange: () => onValueChange(child.props.value) })
          : child
      )}
    </div>
  );
}

export function RadioGroupItem({ value, checked, onChange, id, children, ...props }) {
  return (
    <label htmlFor={id} style={{ display: "flex", alignItems: "center", cursor: "pointer", gap: 8 }}>
      <input
        type="radio"
        id={id}
        value={value}
        checked={checked}
        onChange={onChange}
        style={{ marginRight: 6 }}
        {...props}
      />
      {children}
    </label>
  );
}
