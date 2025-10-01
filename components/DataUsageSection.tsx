import React from 'react';
import { Eye } from 'lucide-react';
import { PrivacyPolicySection, Subsection } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const DataUsageSection = () => (
  <PrivacyPolicySection
    icon={<Eye />}
    title="3.0 How We Use Your Information"
  >
    <Subsection title="3.1 Service Provision">
      <ul className={styles.bulletList}>
        <li>Provide AI-powered personal assistant services (with your consent)</li>
        <li>Personalize your experience and recommendations</li>
        <li>Sync data across your devices</li>
        <li>Process your goals, tasks, and scheduling requests</li>
      </ul>
    </Subsection>

    <Subsection title="3.2 AI Processing with Privacy Protections">
      <ul className={styles.bulletList}>
        <li><strong>Data Anonymization:</strong> Personal identifiers are removed before AI processing</li>
        <li><strong>Pseudonymization:</strong> Sensitive data is replaced with placeholders for AI services</li>
        <li><strong>Consent-Based Processing:</strong> AI features only process data you've specifically consented to</li>
        <li><strong>Rehydration Controls:</strong> Original data is restored only for your viewing, never stored by AI services</li>
      </ul>
    </Subsection>

    <Subsection title="3.3 Service Improvement">
      <ul className={styles.bulletList}>
        <li>Analyze usage patterns to improve features (with anonymized data)</li>
        <li>Debug technical issues and improve performance</li>
        <li>Develop new features based on user needs</li>
        <li>Maintain audit trails for transparency and compliance</li>
      </ul>
    </Subsection>

    <Subsection title="3.4 Legal Basis for Processing">
      <p>We process your data based on:</p>
      <ul className={styles.bulletList}>
        <li><strong>Contract:</strong> To provide the services you've requested</li>
        <li><strong>Legitimate Interest:</strong> To improve our services and ensure security</li>
        <li><strong>Consent:</strong> For AI features, marketing communications, and optional data processing</li>
        <li><strong>Legal Obligation:</strong> To comply with applicable laws and maintain audit records</li>
      </ul>
    </Subsection>
  </PrivacyPolicySection>
);