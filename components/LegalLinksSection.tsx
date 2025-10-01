import React from 'react';
import { ExternalLink } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const LegalLinksSection = () => (
  <PrivacyPolicySection
    icon={<ExternalLink />}
    title="13.0 Required Links and References"
  >
    <Subsection title="13.1 California Privacy Rights">
      <SpecialBox variant="action">
        <p><a href="/privacy/do-not-sell" className={styles.emailLink}>Do Not Sell or Share My Personal Information</a></p>
        <p><a href="/privacy/limit-sensitive" className={styles.emailLink}>Limit the Use of My Sensitive Personal Information</a></p>
      </SpecialBox>
    </Subsection>

    <Subsection title="13.2 Cookie Management">
      <SpecialBox variant="action">
        <p><a href="/privacy/cookies" className={styles.emailLink}>Manage Cookies / Cookie Preferences</a></p>
      </SpecialBox>
    </Subsection>

    <Subsection title="13.3 Website Footer Notice">
      <SpecialBox variant="highlight">
        <p><strong>Note:</strong> These privacy control links should be prominently displayed in the website footer and on relevant pages throughout the application for easy user access.</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);