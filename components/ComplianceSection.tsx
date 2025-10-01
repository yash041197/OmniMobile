import React from 'react';
import { Globe } from 'lucide-react';
import { PrivacyPolicySection, Subsection } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const ComplianceSection = () => (
  <PrivacyPolicySection
    icon={<Globe />}
    title="7.0 International Transfers and Regional Compliance"
  >
    <Subsection title="7.1 International Transfers">
      <p>Your data may be transferred to and processed in countries outside your residence. We ensure adequate protection through:</p>
      <ul className={styles.bulletList}>
        <li>Standard Contractual Clauses approved by relevant authorities</li>
        <li>Adequacy decisions where available</li>
        <li>Additional safeguards for sensitive data</li>
        <li>Enhanced anonymization for cross-border AI processing</li>
      </ul>
    </Subsection>

    <Subsection title="7.2 Regional Privacy Laws">
      <p>We comply with applicable privacy laws including:</p>
      <ul className={styles.bulletList}>
        <li><strong>UK GDPR:</strong> For UK residents</li>
        <li><strong>CCPA/CPRA:</strong> For California residents</li>
        <li><strong>Other U.S. State Laws:</strong> As applicable to your location</li>
      </ul>
    </Subsection>
  </PrivacyPolicySection>
);