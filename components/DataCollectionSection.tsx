import React from 'react';
import { Database } from 'lucide-react';
import { PrivacyPolicySection, Subsection } from './PrivacyPolicySection';
import styles from './PrivacyPolicyContent.module.css';

export const DataCollectionSection = () => (
  <PrivacyPolicySection
    icon={<Database />}
    title="2.0 Information We Collect"
  >
    <Subsection title="2.1 Account Information">
      <ul className={styles.bulletList}>
        <li>Email address and display name</li>
        <li>Profile information you choose to provide</li>
        <li>Authentication data (encrypted passwords or OAuth tokens)</li>
        <li>Account preferences and settings</li>
      </ul>
    </Subsection>

    <Subsection title="2.2 Usage Data">
      <ul className={styles.bulletList}>
        <li>Device information (device type, operating system, browser)</li>
        <li>IP address and approximate location</li>
        <li>App usage patterns and feature interactions</li>
        <li>Performance and error logs</li>
      </ul>
    </Subsection>

    <Subsection title="2.3 AI Interaction Data (with Consent)">
      <p>Only collected and processed when you provide explicit consent for specific AI features:</p>
      <ul className={styles.bulletList}>
        <li><strong>AI Chat Data:</strong> Chat messages and AI conversations (requires ai_chat consent)</li>
        <li><strong>Goal Analysis Data:</strong> Goals, tasks, and progress information (requires goal_analysis consent)</li>
        <li><strong>Mood Insights Data:</strong> Mood logs and emotional patterns (requires mood_insights consent)</li>
        <li><strong>Travel Planning Data:</strong> Travel preferences and itineraries (requires travel_planning consent)</li>
        <li>Calendar and scheduling data when connected</li>
        <li>Shopping lists and preferences</li>
        <li>Photos and files you upload for AI processing</li>
      </ul>
    </Subsection>

    <Subsection title="2.4 Data Processing Audit Logs">
      <ul className={styles.bulletList}>
        <li>Consent decisions and changes (with timestamps)</li>
        <li>Data access and processing events</li>
        <li>AI service interactions (anonymized)</li>
        <li>Data subject rights requests and responses</li>
      </ul>
    </Subsection>
  </PrivacyPolicySection>
);