import React from 'react';
import { Bot } from 'lucide-react';
import { PrivacyPolicySection, Subsection, SpecialBox } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const AIProcessingSection = () => (
  <PrivacyPolicySection
    icon={<Bot />}
    title="9.0 AI Data Processing and Privacy Protection"
  >
    <Subsection title="9.1 Consent Management System">
      <p>We implement a granular consent management system that gives you complete control over AI data processing:</p>
      <ul className={styles.bulletList}>
        <li><strong>AI Chat Consent (ai_chat):</strong> Controls processing of your chat conversations for AI assistance</li>
        <li><strong>Goal Analysis Consent (goal_analysis):</strong> Controls AI analysis of your goals and tasks</li>
        <li><strong>Mood Insights Consent (mood_insights):</strong> Controls AI processing of your mood data</li>
        <li><strong>Travel Planning Consent (travel_planning):</strong> Controls AI assistance with travel planning</li>
      </ul>
      <SpecialBox variant="highlight">
        <p><strong>Your Control:</strong> Each AI feature requires separate consent. You can grant or revoke consent at any time through your privacy settings. Consent is version-controlled (current: v1.0.0) and all changes are logged for transparency.</p>
      </SpecialBox>
    </Subsection>

    <Subsection title="9.2 Data Anonymization and AI Gateway">
      <p>Before any data reaches AI services like OpenAI, we implement comprehensive privacy protections:</p>
      <ul className={styles.bulletList}>
        <li><strong>PII Redaction:</strong> Email addresses, phone numbers, and personal identifiers are automatically removed</li>
        <li><strong>Pseudonymization:</strong> Names, addresses, and sensitive information are replaced with placeholders</li>
        <li><strong>Configurable Redaction Levels:</strong> Minimal, standard, or aggressive anonymization based on data sensitivity</li>
        <li><strong>Anonymization Mapping:</strong> Secure storage of placeholder-to-original mappings for data rehydration</li>
      </ul>
    </Subsection>

    <Subsection title="9.3 Third-Party AI Services">
      <p>When you consent to AI features, we may use third-party AI services with strict privacy controls:</p>
      <ul className={styles.bulletList}>
        <li><strong>OpenAI Integration:</strong> Used for chat, goal analysis, and content generation (with anonymized data)</li>
        <li><strong>Data Processing Agreements:</strong> All AI service providers are contractually bound to protect your data</li>
        <li><strong>No Training Data Use:</strong> Your data is not used to train third-party AI models</li>
        <li><strong>Automatic Data Deletion:</strong> AI service providers delete your data after processing</li>
      </ul>
    </Subsection>

    <Subsection title="9.4 Audit Trail and Transparency">
      <ul className={styles.bulletList}>
        <li>Complete audit logs of all consent decisions and changes</li>
        <li>Detailed records of AI processing events and data anonymization</li>
        <li>Transparent logging of data sent to and received from AI services</li>
        <li>User-accessible privacy dashboard showing all AI interactions</li>
      </ul>
    </Subsection>

    <Subsection title="9.5 Automated Decision-Making Rights">
      <p>You have the right to:</p>
      <ul className={styles.bulletList}>
        <li>Request human intervention in AI-generated recommendations</li>
        <li>Express your point of view regarding AI processing</li>
        <li>Contest AI-generated decisions or suggestions</li>
        <li>Opt out of specific AI processing features while maintaining others</li>
        <li>Access detailed explanations of AI processing logic</li>
      </ul>
    </Subsection>

    <Subsection title="9.6 Expected Consequences and Significance">
      <SpecialBox variant="action">
        <p><strong>Purpose:</strong> AI processing enhances your productivity through personalized insights, smart recommendations, and intelligent assistance.</p>
        <p><strong>Expected Benefits:</strong> More relevant suggestions, automated task organization, mood pattern insights, and travel planning assistance.</p>
        <p><strong>Privacy Impact:</strong> All AI processing uses anonymized data, with full audit trails and user control over consent preferences.</p>
      </SpecialBox>
    </Subsection>
  </PrivacyPolicySection>
);