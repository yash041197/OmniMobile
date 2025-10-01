import React from 'react';
import styles from './BillingToggle.module.css';

interface BillingToggleProps {
  billingPeriod: 'monthly' | 'yearly';
  onToggle: (period: 'monthly' | 'yearly') => void;
  className?: string;
}

export const BillingToggle = ({
  billingPeriod,
  onToggle,
  className,
}: BillingToggleProps) => {
  return (
    <section className={`${styles.billingToggleSection} ${className || ''}`}>
      <div className={styles.billingToggle}>
        <button
          className={`${styles.toggleButton} ${
            billingPeriod === 'monthly' ? styles.active : ''
          }`}
          onClick={() => onToggle('monthly')}
        >
          Monthly
        </button>
        <button
          className={`${styles.toggleButton} ${
            billingPeriod === 'yearly' ? styles.active : ''
          }`}
          onClick={() => onToggle('yearly')}
        >
          Yearly
          <span className={styles.savingsBadge}>Save 17%</span>
        </button>
      </div>
    </section>
  );
};