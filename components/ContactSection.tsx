import React from 'react';
import { Mail } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const ContactSection = () => (
  <PrivacyPolicySection
    icon={<Mail />}
    title="12.0 Contact and Complaints"
    variant="contact"
  >
    <Subsection title="12.1 Data Controller Contact">
      <div className={styles.contactDetails}>
        <p><strong>Company:</strong> MindOrbit UK Limited</p>
        <p><strong>Registration:</strong> Company No. 16526873 (England and Wales)</p>
        <p><strong>Privacy Email:</strong> <a href="mailto:founder@omnipa.ai" className={styles.contactLink}>founder@omnipa.ai</a></p>
        <p><strong>Data Subject Requests:</strong> <a href="mailto:founder@omnipa.ai" className={styles.contactLink}>founder@omnipa.ai</a></p>
        <p><strong>General Support:</strong> <a href="mailto:founder@omnipa.ai" className={styles.contactLink}>founder@omnipa.ai</a></p>
        <p><strong>Postal Address:</strong><br />
        MindOrbit UK Limited<br />
        5 Webster Road<br />
        Stanford Le Hope, SS17 0BD<br />
        United Kingdom</p>
      </div>
    </Subsection>

    <Subsection title="12.2 UK Complaints">
      <p>If your privacy concerns are not resolved to your satisfaction, you can contact the UK's supervisory authority:</p>
      <SpecialBox variant="action">
        <p><strong>Information Commissioner's Office (ICO)</strong></p>
        <p>Website: <a href="https://ico.org.uk" className={styles.contactLink} target="_blank" rel="noopener noreferrer">ico.org.uk</a></p>
        <p>Phone: 0303 123 1113</p>
        <p>Live Chat: Available on ICO website</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);