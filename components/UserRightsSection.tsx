import React from 'react';
import { Shield } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const UserRightsSection = () => (
  <PrivacyPolicySection
    icon={<Shield />}
    title="6.0 Your Rights and Privacy Controls"
  >
    <Subsection title="6.1 Data Subject Rights">
      <p>Under UK GDPR and applicable privacy laws, you have the right to:</p>
      <ul className={styles.bulletList}>
        <li><strong>Access:</strong> Request a copy of your personal data and AI processing records</li>
        <li><strong>Correct:</strong> Update or correct inaccurate information</li>
        <li><strong>Delete:</strong> Request deletion of your personal data and AI interaction history</li>
        <li><strong>Export:</strong> Receive your data in a portable format</li>
        <li><strong>Restrict:</strong> Limit how we process your data</li>
        <li><strong>Object:</strong> Opt out of certain processing activities</li>
        <li><strong>Consent Management:</strong> Grant or revoke consent for AI features at any time</li>
      </ul>
    </Subsection>

    <Subsection title="6.2 AI Privacy Controls">
      <p>You have specific rights regarding AI data processing:</p>
      <ul className={styles.bulletList}>
        <li><strong>Granular Consent:</strong> Control each AI feature independently</li>
        <li><strong>Processing Transparency:</strong> View all AI interactions and data sent/received</li>
        <li><strong>Anonymization Levels:</strong> Choose your preferred data anonymization level</li>
        <li><strong>AI Opt-out:</strong> Disable all AI processing while keeping other features</li>
        <li><strong>Data Rehydration Control:</strong> Control when original data is restored from anonymized versions</li>
      </ul>
    </Subsection>

    <Subsection title="6.3 How to Exercise Your Rights">
      <SpecialBox variant="action">
        <p><strong>In-App Privacy Settings:</strong> Access comprehensive privacy controls in your account settings</p>
        <p><strong>Email Requests:</strong> <a href="mailto:founder@omnipa.ai" className={styles.emailLink}>founder@omnipa.ai</a></p>
        <p><strong>Data Subject Requests:</strong> <a href="mailto:founder@omnipa.ai" className={styles.emailLink}>founder@omnipa.ai</a></p>
        <p><strong>Response Time:</strong> We respond to all requests within 30 days with detailed status updates</p>
      </SpecialBox>
    </Subsection>

    <Subsection title="6.4 Consent Management">
      <p>Your consent preferences are:</p>
      <ul className={styles.bulletList}>
        <li>Version-controlled (current: v1.0.0) with full change history</li>
        <li>Immediately effective when changed</li>
        <li>Audited and logged for transparency</li>
        <li>Accessible through your privacy dashboard</li>
        <li>Granular per AI feature and data type</li>
      </ul>
    </Subsection>

    <Subsection title="6.5 Authorized Agent Submissions">
      <p>You may designate an authorized agent to submit requests on your behalf. We honor authorized agent submissions consistent with applicable requirements, including:</p>
      <ul className={styles.bulletList}>
        <li>Verification of the agent's authority to act on your behalf</li>
        <li>Confirmation of your identity and the validity of the request</li>
        <li>Compliance with applicable state and federal laws governing agent submissions</li>
        <li>Appropriate documentation demonstrating the agent-consumer relationship</li>
      </ul>
    </Subsection>
  </PrivacyPolicySection>
);