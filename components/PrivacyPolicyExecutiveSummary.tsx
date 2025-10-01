import React from 'react';
import { AlertCircle } from 'lucide-react';
import { PrivacyPolicySection } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const PrivacyPolicyExecutiveSummary = () => (
  <PrivacyPolicySection
    icon={<AlertCircle />}
    title="Executive Summary"
    variant="summary"
  >
    <p className={styles.summaryText}>
      We're committed to protecting your privacy. This policy explains in clear terms how MindOrbit UK Limited collects, uses, and protects your personal data when you use OmniPA. We collect only the data necessary to provide our AI-powered personal assistant services, never sell your information, and give you full control over your data through our granular consent system. You have the right to access, correct, delete, or export your data at any time.
    </p>
    <div className={styles.quickReference}>
      <div className={styles.quickItem}>
        <strong>What we collect:</strong> Account info, usage data, AI interactions (with your consent)
      </div>
      <div className={styles.quickItem}>
        <strong>Why:</strong> To provide and improve our AI assistant services with privacy-first design
      </div>
      <div className={styles.quickItem}>
        <strong>Your rights:</strong> Granular consent controls, access, correct, delete, export your data anytime
      </div>
      <div className={styles.quickItem}>
        <strong>AI Privacy:</strong> Data anonymized before AI processing, consent required for each AI feature
      </div>
    </div>
  </PrivacyPolicySection>
);