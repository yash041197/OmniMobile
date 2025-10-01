import React from 'react';
import styles from './PrivacyPolicyContent.module.css';

export const PrivacyPolicyHeader = () => (
  <header className={`${styles.header} ${styles.animateOnScroll}`}>
    <h1 className={styles.title}>
      <span className={styles.gradientText}>Privacy</span> Policy
    </h1>
    <div className={styles.companyInfo}>
      <p className={styles.companyName}>MindOrbit UK Limited</p>
      <p className={styles.companyDetails}>Company No. 16526873 | 5 Webster Road, Stanford Le Hope, SS17 0BD</p>
    </div>
    <div className={styles.dateInfo}>
      <p className={styles.effectiveDate}>Effective: 05/09/2025</p>
      <p className={styles.lastUpdated}>Last Updated: 05/09/2025</p>
    </div>
  </header>
);