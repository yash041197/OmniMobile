import React, { forwardRef, LabelHTMLAttributes } from "react";
import styles from "./Label.module.css";

type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={`${styles.label} ${className || ""}`}
        {...props}
      />
    );
  }
);

Label.displayName = "Label";