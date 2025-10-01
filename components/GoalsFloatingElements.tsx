import React, { forwardRef } from 'react';
import { Target, BarChart2 } from 'lucide-react';
import styles from './GoalsFloatingElements.module.css';

export const GoalsFloatingElements = forwardRef<HTMLDivElement>((props, ref) => {
  return (
    <div ref={ref} className={styles.floatingElements}>
      <div className={`${styles.floatingElement} ${styles.element1}`}>
        <Target />
      </div>
      <div className={`${styles.floatingElement} ${styles.element2}`}>
        <BarChart2 />
      </div>
      <div className={`${styles.floatingElement} ${styles.element3}`}></div>
      <div className={`${styles.floatingElement} ${styles.element4}`}></div>
      <div className={`${styles.floatingElement} ${styles.element5}`}></div>
      <div className={`${styles.floatingElement} ${styles.element6}`}></div>
    </div>
  );
});

GoalsFloatingElements.displayName = 'GoalsFloatingElements';