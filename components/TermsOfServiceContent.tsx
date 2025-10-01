import React, { useEffect, useRef } from 'react';
import {
  Shield,
  FileText,
  Bot,
  Users,
  Mail,
  AlertCircle,
  CreditCard,
  ExternalLink,
  Zap,
  Lock,
  Copyright,
  AlertTriangle,
  Gavel,
  Settings,
  CheckSquare,
  Scale,
  Receipt,
  Wand2,
  Megaphone,
  ShieldAlert,
  ShieldCheck,
  FileUp,
  UserCheck,
} from 'lucide-react';
import styles from './TermsOfServiceContent.module.css';

export const TermsOfServiceContent = ({ className }: { className?: string }) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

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

    const animatedElements = content.querySelectorAll(`.${styles.animateOnScroll}`);
    animatedElements.forEach((el, index) => {
      const element = el as HTMLElement;
      element.style.setProperty('--animation-delay', `${index * 0.15}s`);
      observer.observe(element);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={contentRef} className={`${styles.contentContainer} ${className ?? ''}`}>
      <header className={`${styles.header} ${styles.animateOnScroll}`}>
        <h1 className={styles.title}>
          <span className={styles.gradientText}>Terms</span> of Service
        </h1>
        <div className={styles.companyInfo}>
          <p className={styles.companyName}>MindOrbit UK Limited</p>
          <p className={styles.companyDetails}>Company No. 16526873 | 5 Webster Road, Stanford Le Hope, SS17 0BD</p>
        </div>
        <div className={styles.dateInfo}>
          <p className={styles.effectiveDate}>Effective: 05/09/2025</p>
          <p className={styles.lastUpdated}>Last Updated: 05/09/2025</p>
        </div>
      </header>

      <div className={styles.legalContent}>
        {/* Executive Summary */}
        <div className={`${styles.executiveSummary} ${styles.animateOnScroll}`}>
          <div className={styles.summaryIcon}>
            <AlertCircle />
          </div>
          <div className={styles.summaryContent}>
            <h2 className={styles.summaryTitle}>Executive Summary</h2>
            <p className={styles.summaryText}>
              Welcome to OmniPA! These terms are a legal agreement between you and MindOrbit UK Limited. In simple terms, by using our AI assistant, you agree to follow our rules. We grant you a license to use our service, and in return, you agree to use it responsibly. We own our intellectual property, you own yours. We explain how subscriptions work, your rights as a consumer, and how we handle data. This summary is for convenience; the full terms are what legally apply.
            </p>
            <div className={styles.quickReference}>
              <div className={styles.quickItem}>
                <strong>What you agree to:</strong> Use OmniPA lawfully and respect our intellectual property.
              </div>
              <div className={styles.quickItem}>
                <strong>Your key rights:</strong> You own your content and have specific consumer rights under UK law.
              </div>
              <div className={styles.quickItem}>
                <strong>Your responsibilities:</strong> Keep your account secure and don't misuse the service.
              </div>
            </div>
          </div>
        </div>

        {/* Part 1 */}
        <div className={`${styles.partHeader} ${styles.animateOnScroll}`}>Part 1: General Terms & User Obligations</div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><FileText /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>1.0 Introduction</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.1 Company Details</h3>
              <p>These Terms of Service ("Terms") govern your use of the OmniPA application ("Service") provided by:</p>
              <div className={styles.companyBox}>
                <p><strong>MindOrbit UK Limited</strong></p>
                <p>Company Registration Number: 16526873 (Registered in England and Wales)</p>
                <p>Registered Address: 5 Webster Road, Stanford Le Hope, SS17 0BD, United Kingdom</p>
                <p>Contact Email: <a href="mailto:founder@omnipa.ai" className={styles.emailLink}>founder@omnipa.ai</a></p>
              </div>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.2 Agreement to Terms</h3>
              <p>By creating an account or using our Service, you agree to be bound by these Terms and our Privacy Policy. If you do not agree, you may not use the Service.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><UserCheck /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>2.0 Eligibility and Account Registration</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.1 Age Requirement</h3>
              <p>You must be at least 13 years old to use OmniPA. Users between 13 and 18 must have parental or guardian consent.</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.2 Account Security</h3>
              <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized use.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Bot /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>3.0 The OmniPA Service</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.1 Service Description</h3>
              <p>OmniPA is an AI-powered personal assistant designed to help with planning, goal tracking, and productivity. The Service is provided on an "as is" and "as available" basis.</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.2 Service Availability</h3>
              <p>We do not guarantee that the Service will always be available, uninterrupted, or error-free. We may suspend, withdraw, or restrict the availability of all or any part of our Service for business and operational reasons.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Shield /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>4.0 Acceptable Use Policy</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>4.1 Prohibited Activities</h3>
              <p>You agree not to use the Service for any unlawful purpose, to solicit others to perform or participate in any unlawful acts, or to violate any international, federal, or local regulations.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><FileUp /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>5.0 User Content</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>5.1 Your Content</h3>
              <p>You retain all ownership rights to the content you submit to the Service ("User Content").</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>5.2 License to Us</h3>
              <p>By submitting User Content, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and display such content solely for the purpose of providing and improving the Service.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><ExternalLink /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>6.0 Third-Party Services</h2>
            <p>Our Service may integrate with or contain links to third-party websites or services that are not owned or controlled by MindOrbit UK Limited. We are not responsible for the content or practices of any third-party services.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><CreditCard /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>7.0 Subscriptions, Trials, and Payments</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>7.1 Subscription Plans</h3>
              <p>Certain features of the Service may be available only through a paid subscription. Details of our plans are available on our <a href="/pricing" className={styles.emailLink}>Pricing Page</a>.</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>7.2 Free Trials</h3>
              <p>We may offer free trials for a specified period. At the end of the trial, you will be automatically charged for the selected subscription unless you cancel.</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>7.3 Billing and Payments</h3>
              <p>Subscriptions are billed in advance on a recurring basis. You authorize us to charge your payment method for the subscription fees.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Scale /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>8.0 Consumer Rights (UK)</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>8.1 Cooling-Off Period</h3>
              <p>Under the Consumer Contracts Regulations 2013, you have the right to cancel your subscription within 14 days of purchase for a full refund, provided you have not started using the paid features of the Service.</p>
            </div>
          </div>
        </div>

        {/* Part 2 */}
        <div className={`${styles.partHeader} ${styles.animateOnScroll}`}>Part 2: Service Management & Legal Protections</div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Receipt /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>9.0 Refund Policy</h2>
            <p>Except when required by law (such as during the 14-day cooling-off period), paid subscription fees are non-refundable.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Wand2 /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>10.0 Service Changes and Updates</h2>
            <p>We reserve the right to modify or discontinue the Service at any time. We will provide reasonable notice of any material changes that adversely affect you.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Zap /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>11.0 Termination</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>11.1 Termination by You</h3>
              <p>You may terminate your account at any time through your account settings or by contacting us.</p>
            </div>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>11.2 Termination by Us</h3>
              <p>We may terminate or suspend your account immediately, without prior notice, for any reason, including a breach of these Terms.</p>
            </div>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Lock /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>12.0 Data Protection and Privacy</h2>
            <p>Our collection and use of personal information is governed by our <a href="/privacy" className={styles.emailLink}>Privacy Policy</a>, which is incorporated into these Terms by reference.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Copyright /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>13.0 Intellectual Property</h2>
            <p>The Service and its original content, features, and functionality are and will remain the exclusive property of MindOrbit UK Limited and its licensors.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Megaphone /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>14.0 DMCA Notice and Takedown Policy</h2>
            <p>We respect the intellectual property rights of others and will respond to notices of alleged copyright infringement that comply with applicable law.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><AlertTriangle /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>15.0 Disclaimers and Warranties</h2>
            <p>The Service is provided "as is" without warranties of any kind. We disclaim all warranties, whether express or implied, including the warranties of merchantability, fitness for a particular purpose, and non-infringement.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><ShieldAlert /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>16.0 Limitation of Liability</h2>
            <p>To the fullest extent permitted by law, MindOrbit UK Limited shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to your use of the Service.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><ShieldCheck /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>17.0 Indemnification</h2>
            <p>You agree to defend, indemnify, and hold harmless MindOrbit UK Limited from any claims, liabilities, damages, and expenses arising from your use of the Service or violation of these Terms.</p>
          </div>
        </div>

        {/* Part 3 */}
        <div className={`${styles.partHeader} ${styles.animateOnScroll}`}>Part 3: Legal Framework & Final Provisions</div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Gavel /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>18.0 Governing Law and Dispute Resolution</h2>
            <p>These Terms shall be governed by the laws of England and Wales. Any disputes will be resolved in the courts of England and Wales.</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><Settings /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>19.0 Changes to These Terms</h2>
            <p>We reserve the right to modify these Terms at any time. We will provide notice of material changes. By continuing to use the Service after changes become effective, you agree to be bound by the revised terms.</p>
          </div>
        </div>

        <div className={`${styles.contactCard} ${styles.animateOnScroll}`}>
          <div className={styles.contactIcon}><Mail /></div>
          <h2 className={styles.contactTitle}>20.0 Contact Information</h2>
          <p>If you have any questions about these Terms, please contact us at:</p>
          <div className={styles.contactDetails}>
            <p><strong>Email:</strong> <a href="mailto:founder@omnipa.ai" className={styles.contactLink}>founder@omnipa.ai</a></p>
            <p><strong>Postal Address:</strong><br />
            MindOrbit UK Limited<br />
            5 Webster Road<br />
            Stanford Le Hope, SS17 0BD<br />
            United Kingdom</p>
          </div>
        </div>

        <div className={`${styles.sectionCard} ${styles.animateOnScroll}`}>
          <div className={styles.sectionIcon}><CheckSquare /><div className={styles.iconGlow}></div></div>
          <div className={styles.sectionContent}>
            <h2 className={styles.sectionTitle}>21.0 Annex A — Implementation Checklist</h2>
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>21.1 Electronic Commerce Regulations Compliance</h3>
              <ul className={styles.bulletList}>
                <li>Company details are clearly provided (Section 1.1).</li>
                <li>Contact information is easily accessible (Section 20.0).</li>
                <li>Pricing and subscription terms are transparently stated (Section 7.0).</li>
                <li>Terms are provided in a way that can be stored and reproduced.</li>
              </ul>
            </div>
            <div className={styles.highlightBox}>
              <p><strong>Internal Reference:</strong> This checklist ensures compliance with the Electronic Commerce (EC Directive) Regulations 2002 and other relevant UK laws.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};