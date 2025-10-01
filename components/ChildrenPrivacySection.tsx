import React from 'react';
import { Shield } from 'lucide-react';
import { PrivacyPolicySection, Subsection } from './PrivacyPolicySection';

export const ChildrenPrivacySection = () => (
  <PrivacyPolicySection
    icon={<Shield />}
    title="8.0 Children's Privacy"
  >
    <Subsection title="8.1 Age Requirements">
      <p>Our service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided personal information, please contact us immediately.</p>
    </Subsection>

    <Subsection title="8.2 Teen Users (13-17)">
      <p>Users between 13-17 years old should have parental consent before using our service. We may require additional verification for teen accounts and enhanced privacy protections for AI features.</p>
    </Subsection>
  </PrivacyPolicySection>
);