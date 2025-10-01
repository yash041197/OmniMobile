import React from 'react';
import { Users } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const DataSharingSection = () => (
  <PrivacyPolicySection
    icon={<Users />}
    title="4.0 Data Sharing and Disclosure"
  >
    <Subsection title="4.1 Third-Party Service Providers">
      <p>We may share data with trusted service providers who help us operate our service:</p>
      <ul className={styles.bulletList}>
        <li>Cloud hosting providers (for data storage and processing)</li>
        <li><strong>AI service providers (OpenAI):</strong> Only anonymized data, only with your explicit consent</li>
        <li>Analytics and performance monitoring services</li>
        <li>Customer support and communication platforms</li>
      </ul>
      <p>All third parties are contractually bound to protect your data and use it only for specified purposes.</p>
    </Subsection>

    <Subsection title="4.2 AI Service Data Sharing Safeguards">
      <ul className={styles.bulletList}>
        <li>Data is anonymized before sharing with AI services</li>
        <li>Consent required for each type of AI processing</li>
        <li>No raw personal data ever sent to AI services</li>
        <li>AI service providers delete data immediately after processing</li>
        <li>Full audit trail of all AI service interactions</li>
      </ul>
    </Subsection>

    <Subsection title="4.3 Legal Requirements">
      <p>We may disclose your information if required by law or to:</p>
      <ul className={styles.bulletList}>
        <li>Comply with legal processes or government requests</li>
        <li>Protect our rights, property, or safety</li>
        <li>Prevent fraud or security threats</li>
        <li>Enforce our terms of service</li>
      </ul>
    </Subsection>

    <Subsection title="4.4 What We Don't Do">
      <SpecialBox variant="highlight">
        <p>We do not sell, rent, or trade your personal information to third parties for their marketing purposes. We never share raw personal data with AI services - only anonymized, consent-based data.</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);