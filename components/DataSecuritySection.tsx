import React from 'react';
import { Lock } from 'lucide-react';
import { PrivacyPolicySection, Subsection } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const DataSecuritySection = () => (
  <PrivacyPolicySection
    icon={<Lock />}
    title="5.0 Data Security and Retention"
  >
    <Subsection title="5.1 Security Measures">
      <ul className={styles.bulletList}>
        <li>End-to-end encryption for sensitive data</li>
        <li>Secure anonymization before AI processing</li>
        <li>Regular security audits and vulnerability assessments</li>
        <li>Access controls and employee training</li>
        <li>Secure cloud infrastructure with industry-standard protections</li>
        <li>Encrypted audit logs and consent records</li>
      </ul>
    </Subsection>

    <Subsection title="5.2 Data Retention Policies">
      <ul className={styles.bulletList}>
        <li><strong>Account Data:</strong> Retained while your account is active and for 30 days after deletion</li>
        <li><strong>Usage Data:</strong> Anonymized and retained for up to 2 years for analytics</li>
        <li><strong>AI Conversations:</strong> Retained according to your consent preferences, anonymized after processing</li>
        <li><strong>Consent Records:</strong> Retained for 7 years for legal compliance</li>
        <li><strong>Audit Logs:</strong> Retained for 3 years for security and compliance purposes</li>
        <li><strong>Legal Data:</strong> Retained as required by applicable laws</li>
      </ul>
    </Subsection>

    <Subsection title="5.3 AI Data Processing Retention">
      <ul className={styles.bulletList}>
        <li>Anonymized data sent to AI services is not retained by those services</li>
        <li>AI interaction logs retained locally with encryption</li>
        <li>Anonymization mappings securely stored and regularly purged</li>
        <li>Consent history maintained for transparency and legal compliance</li>
      </ul>
    </Subsection>
  </PrivacyPolicySection>
);