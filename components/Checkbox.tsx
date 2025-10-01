import React, { forwardRef, InputHTMLAttributes } from "react";
import { Check } from "lucide-react";
import styles from "./Checkbox.module.css";

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  labelClassName?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, labelClassName, id, onCheckedChange, ...props }, ref) => {
    const checkboxId = id || React.useId();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onCheckedChange?.(e.target.checked);
      props.onChange?.(e);
    };

    return (
      <div className={styles.container}>
        <input
          type="checkbox"
          id={checkboxId}
          ref={ref}
          className={`${styles.checkbox} ${className || ""}`}
          {...props}
          onChange={handleChange}
        />
        <label htmlFor={checkboxId} className={`${styles.label} ${labelClassName || ""}`}>
          <span className={styles.customCheckbox}>
            <Check className={styles.checkIcon} size={16} strokeWidth={3} />
          </span>
          {label}
        </label>
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";