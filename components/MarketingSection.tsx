import React from 'react';
import { MessageSquare } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const MarketingSection = () => (
  <PrivacyPolicySection
    icon={<MessageSquare />}
    title="10.0 Direct Marketing"
  >
    <Subsection title="10.1 Electronic Marketing">
      <p>Electronic direct marketing communications are sent only in compliance with applicable consent rules and soft opt-in conditions:</p>
      <ul className={styles.bulletList}>
        <li>Explicit consent for new customers and non-customers</li>
        <li>Soft opt-in for existing customers for similar products/services</li>
        <li>Clear identification of the sender in all communications</li>
        <li>Legitimate business contact information provided</li>
      </ul>
    </Subsection>

    <Subsection title="10.2 Unsubscribe Mechanisms">
      <p>Every marketing message includes:</p>
      <SpecialBox variant="action">
        <p>Clear and prominent unsubscribe links or reply mechanisms</p>
        <p>Simple, one-click unsubscribe process</p>
        <p>Immediate processing of unsubscribe requests</p>
        <p>Confirmation of successful unsubscription</p>
      </SpecialBox>
    </Subsection>

    <Subsection title="10.3 Suppression Lists">
      <p>We maintain comprehensive suppression lists to respect your communication preferences and ensure that opt-out requests are honored across all our marketing channels and campaigns.</p>
    </Subsection>
  </PrivacyPolicySection>
);