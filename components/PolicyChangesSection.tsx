import React from 'react';
import { Settings } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const PolicyChangesSection = () => (
  <PrivacyPolicySection
    icon={<Settings />}
    title="11.0 Changes to This Policy"
  >
    <Subsection title="11.1 Policy Updates">
      <p>We may update this privacy policy from time to time to reflect changes in our practices, technologies, or applicable laws. Updates will include:</p>
      <ul className={styles.bulletList}>
        <li>Revised effective dates for all policy changes</li>
        <li>Clear indication of material changes affecting your rights</li>
        <li>Transparent communication about why changes were made</li>
        <li>Reasonable notice period before significant changes take effect</li>
        <li>Updated consent version numbers when AI processing terms change</li>
      </ul>
    </Subsection>

    <Subsection title="11.2 Notification Methods">
      <p>We'll notify you of significant changes through:</p>
      <SpecialBox variant="action">
        <p><strong>Email notifications</strong> to registered users</p>
        <p><strong>In-app notifications</strong> and banners</p>
        <p><strong>Consent dialog updates</strong> for AI processing changes</p>
        <p><strong>Website updates</strong> with change summaries</p>
        <p><strong>Version history</strong> of policy changes available on request</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);