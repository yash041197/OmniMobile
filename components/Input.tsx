import React, { forwardRef, InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className={styles.inputWrapper}>
        <input
          ref={ref}
          className={`${styles.input} ${error ? styles.inputError : ""} ${className || ""}`}
          aria-invalid={error ? "true" : "false"}
          {...props}
        />
        {error && <div className={styles.errorText}>{error}</div>}
      </div>
    );
  }
);

Input.displayName = "Input";
