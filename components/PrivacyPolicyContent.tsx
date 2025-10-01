import React, { useEffect, useRef } from 'react';
import { PrivacyPolicyHeader } from './PrivacyPolicyHeader';
import { PrivacyPolicyExecutiveSummary } from './PrivacyPolicyExecutiveSummary';
import { DataCollectionSection } from './DataCollectionSection';
import { DataUsageSection } from './DataUsageSection';
import { DataSharingSection } from './DataSharingSection';
import { DataSecuritySection } from './DataSecuritySection';
import { UserRightsSection } from './UserRightsSection';
import { ComplianceSection } from './ComplianceSection';
import { ChildrenPrivacySection } from './ChildrenPrivacySection';
import { AIProcessingSection } from './AIProcessingSection';
import { MarketingSection } from './MarketingSection';
import { PolicyChangesSection } from './PolicyChangesSection';
import { ContactSection } from './ContactSection';
import { LegalLinksSection } from './LegalLinksSection';
import { ImplementationSection } from './ImplementationSection';
import { FileText } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const PrivacyPolicyContent = ({ className }: { className?: string }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    // Intersection Observer for scroll-triggered animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.animate);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe content elements for staggered animations
    const animatedElements = content.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

    // Cleanup
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={contentRef} className={`${styles.contentContainer} ${className ?? ''}`}>
      <PrivacyPolicyHeader />

      <div className={styles.legalContent}>
        <PrivacyPolicyExecutiveSummary />

        {/* Section 1.0 - Data Controller Information */}
        <PrivacyPolicySection
          icon={<FileText />}
          title="1.0 Data Controller Information"
        >
          <Subsection title="1.1 Company Details">
            <p>This privacy policy applies to the OmniPA application operated by:</p>
            <SpecialBox variant="company">
              <p><strong>MindOrbit UK Limited</strong></p>
              <p>Company Registration Number: 16526873</p>
              <p>Registered Address: 5 Webster Road, Stanford Le Hope, SS17 0BD, United Kingdom</p>
              <p>Contact Email: <a href="mailto:founder@omnipa.ai" className={styles.emailLink}>founder@omnipa.ai</a></p>
            </SpecialBox>
          </Subsection>
          <Subsection title="1.2 Data Protection Officer">
            <p>For data protection matters, you can contact our designated privacy team at <a href="mailto:founder@omnipa.ai" className={styles.emailLink}>founder@omnipa.ai</a>.</p>
          </Subsection>
        </PrivacyPolicySection>

        <DataCollectionSection />
        <DataUsageSection />
        <DataSharingSection />
        <DataSecuritySection />
        <UserRightsSection />
        <ComplianceSection />
        <ChildrenPrivacySection />
        <AIProcessingSection />
        <MarketingSection />
        <PolicyChangesSection />
        <ContactSection />
        <LegalLinksSection />
        <ImplementationSection />
      </div>
    </div>
  );
};