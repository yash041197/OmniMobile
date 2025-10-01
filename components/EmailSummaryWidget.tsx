import React from 'react';
import { Mail, AlertCircle } from 'lucide-react';
import { useGmailConnection, useGmailMessages } from '../helpers/useGmail';
import { Skeleton } from './Skeleton';
import styles from '../pages/productivity.overview.module.css';

export const EmailSummaryWidget: React.FC = () => {
  const { isConnected, connectionQuery } = useGmailConnection();
  const messagesQuery = useGmailMessages({ limit: 5 });

  const renderContent = () => {
    if (connectionQuery.isFetching || messagesQuery.isFetching) {
      return (
        <div className={styles.emailContent}>
          {[...Array(3)].map((_, index) => (
            <div key={index} className={styles.emailItemSkeleton}>
              <Skeleton style={{ width: '120px', height: '0.875rem' }} />
              <Skeleton style={{ width: '200px', height: '0.8125rem' }} />
            </div>
          ))}
        </div>
      );
    }

    if (!isConnected) {
      return (
        <div className={styles.emailEmptyState}>
          <AlertCircle size={24} />
          <p>Connect your Gmail account to see recent emails</p>
        </div>
      );
    }

    if (messagesQuery.error) {
      return (
        <div className={styles.emailErrorState}>
          <AlertCircle size={24} />
          <p>Failed to load emails</p>
        </div>
      );
    }

    if (!messagesQuery.data?.messages || messagesQuery.data.messages.length === 0) {
      return (
        <div className={styles.emailEmptyState}>
          <Mail size={24} />
          <p>No recent emails</p>
        </div>
      );
    }

    return (
      <div className={styles.emailContent}>
        {messagesQuery.data.messages.slice(0, 5).map((message) => {
          const fromHeader = message.payload.headers.find(h => h.name.toLowerCase() === 'from');
          const subjectHeader = message.payload.headers.find(h => h.name.toLowerCase() === 'subject');
          
          const senderName = fromHeader?.value?.split('<')[0]?.trim() || 'Unknown sender';
          const subject = subjectHeader?.value || 'No subject';

          return (
            <div key={message.id} className={styles.emailItem}>
              <div className={styles.emailSender}>{senderName}</div>
              <div className={styles.emailSubject}>{subject}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={styles.emailWidget}>
      <div className={styles.emailHeader}>
        <Mail size={20} />
        <h3>Recent Emails</h3>
      </div>
      {renderContent()}
    </div>
  );
};