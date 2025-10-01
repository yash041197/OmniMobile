import React, { forwardRef, InputHTMLAttributes } from "react";
import styles from "./NativeCheckbox.module.css";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const NativeCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <div className={`${styles.checkboxWrapper} ${className || ""}`}>
        <input
          ref={ref}
          type="checkbox"
          id={id}
          className={styles.checkbox}
          {...props}
        />
        {label && (
          <label htmlFor={id} className={styles.label}>
            {label}
          </label>
        )}
      </div>
    );
  }
);

NativeCheckbox.displayName = "NativeCheckbox";