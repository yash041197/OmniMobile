import React from 'react';
import { ArrowLeft, Info } from 'lucide-react';
import { Button } from './Button';
import styles from './EmailThreadView.module.css';

interface EmailThreadViewProps {
  emailId: string | null;
  onBack: () => void;
  className?: string;
}

export const EmailThreadView = ({ emailId, onBack, className }: EmailThreadViewProps) => {
  if (!emailId) {
    return null;
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft />
        </Button>
        <div className={styles.headerInfo}>
          <h3 className={styles.subject}>Email Thread View</h3>
          <p className={styles.participants}>From: you@example.com, To: them@example.com</p>
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.placeholder}>
          <Info size={48} className={styles.placeholderIcon} />
          <h4 className={styles.placeholderTitle}>Full Email View Not Available</h4>
          <p className={styles.placeholderText}>
            This is a placeholder for the detailed email thread view.
            An endpoint to fetch the full content of an email thread is required to implement this feature.
          </p>
        </div>
      </div>
    </div>
  );
};