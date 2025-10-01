import React, { forwardRef, InputHTMLAttributes } from "react";
import styles from "./NativeRadioGroup.module.css";

interface RadioGroupProps {
  name: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

interface RadioItemProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: string;
  label?: string;
}

export const NativeRadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  ({ name, value, onValueChange, children, className, ...props }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      onValueChange?.(event.target.value);
    };

    return (
      <div ref={ref} className={`${styles.radioGroup} ${className || ""}`} {...props}>
        {React.Children.map(children, (child) => {
          if (React.isValidElement<RadioItemProps>(child)) {
            return React.cloneElement(child, {
              ...child.props,
              name,
              checked: child.props.value === value,
              onChange: handleChange,
            });
          }
          return child;
        })}
      </div>
    );
  }
);

export const NativeRadioItem = forwardRef<HTMLInputElement, RadioItemProps>(
  ({ className, label, id, value, ...props }, ref) => {
    return (
      <div className={`${styles.radioWrapper} ${className || ""}`}>
        <input
          ref={ref}
          type="radio"
          id={id}
          value={value}
          className={styles.radio}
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

NativeRadioGroup.displayName = "NativeRadioGroup";
NativeRadioItem.displayName = "NativeRadioItem";