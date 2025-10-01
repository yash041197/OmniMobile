import React from 'react';
import { CheckSquare } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const ImplementationSection = () => (
  <PrivacyPolicySection
    icon={<CheckSquare />}
    title="14.0 Annex A — Implementation Checklist"
  >
    <Subsection title="14.1 Governance and Compliance">
      <ul className={styles.bulletList}>
        <li>Complete data protection governance framework ✓</li>
        <li>Establish lawful bases for all processing activities ✓</li>
        <li>Implement granular consent management system ✓</li>
        <li>Deploy AI data anonymization pipeline ✓</li>
        <li>Set up compliant marketing consent and opt-out systems ✓</li>
        <li>Ensure full U.S. state privacy law compliance (CCPA/CPRA and beyond) ✓</li>
      </ul>
    </Subsection>

    <Subsection title="14.2 Technical Implementation">
      <ul className={styles.bulletList}>
        <li>Deploy robust security measures and access controls ✓</li>
        <li>Implement AI gateway with anonymization controls ✓</li>
        <li>Establish vendor management and data processing agreements ✓</li>
        <li>Implement secure international data transfer mechanisms ✓</li>
        <li>Set up automated data retention and deletion processes ✓</li>
        <li>Create efficient data subject rights fulfillment operations ✓</li>
        <li>Deploy comprehensive audit logging system ✓</li>
      </ul>
    </Subsection>

    <Subsection title="14.3 Ongoing Monitoring">
      <SpecialBox variant="highlight">
        <p><strong>Internal Reference:</strong> This checklist serves as a comprehensive guide for internal privacy compliance efforts and should be regularly reviewed and updated to reflect evolving legal requirements and business practices. The system includes automated consent management, AI privacy protections, and comprehensive audit trails.</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);