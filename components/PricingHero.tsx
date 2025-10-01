import React from 'react';
import { BillingToggle } from './BillingToggle';
import styles from './PricingHero.module.css';

interface PricingHeroProps {
  billingPeriod: 'monthly' | 'yearly';
  setBillingPeriod: (period: 'monthly' | 'yearly') => void;
  className?: string;
}

export const PricingHero = ({
  billingPeriod,
  setBillingPeriod,
  className,
}: PricingHeroProps) => {
  return (
    <div className={`${styles.heroContainer} ${className || ''}`}>
      <section className={styles.heroSection}>
        <h1 className={styles.heroTitle}>
          Choose Your <span className={styles.gradientText}>Perfect Plan</span>
        </h1>
        <p className={styles.heroSubtitle}>
          Start with our free trial and upgrade anytime to unlock more powerful
          features for your productivity journey.
        </p>
      </section>

      <BillingToggle
        billingPeriod={billingPeriod}
        onToggle={setBillingPeriod}
      />
    </div>
  );
};