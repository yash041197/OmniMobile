import React from 'react';
import { Sparkles, Info } from 'lucide-react';
import styles from './AIEmailInsights.module.css';

export const AIEmailInsights = ({ className }: { className?: string }) => {
  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <Sparkles className={styles.headerIcon} />
        <h3 className={styles.title}>AI Email Insights</h3>
      </div>
      <div className={styles.content}>
        <div className={styles.placeholder}>
          <Info size={32} className={styles.placeholderIcon} />
          <h4 className={styles.placeholderTitle}>Insights Coming Soon</h4>
          <p className={styles.placeholderText}>
            AI-powered analysis of your inbox is not yet available.
            This feature requires a dedicated backend service to process emails and generate insights.
          </p>
        </div>
      </div>
    </div>
  );
};