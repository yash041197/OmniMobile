import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Archive, Trash2, MailOpen } from 'lucide-react';
import { GmailMessage } from '../endpoints/gmail/messages_GET.schema';
import { Button } from './Button';
import styles from './EmailListItem.module.css';

interface EmailListItemProps {
  email: GmailMessage;
  onSelect: (emailId: string) => void;
  className?: string;
}

const getHeaderValue = (headers: { name: string; value: string }[], name: string): string => {
  const header = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return header?.value || 'Unknown';
};

export const EmailListItem = ({ email, onSelect, className }: EmailListItemProps) => {
  const from = getHeaderValue(email.payload.headers, 'From');
  const subject = getHeaderValue(email.payload.headers, 'Subject');
  const date = email.internalDate ? new Date(parseInt(email.internalDate, 10)) : new Date();

  const handleAction = (e: React.MouseEvent, action: string) => {
    e.stopPropagation();
    // In a real implementation, these would trigger mutations
    console.log(`${action} email: ${email.id}`);
    alert(`${action} functionality not implemented.`);
  };

  return (
    <div className={`${styles.item} ${className || ''}`} onClick={() => onSelect(email.id)}>
      <div className={styles.mainContent}>
        <div className={styles.senderInfo}>
          <span className={styles.sender}>{from.split('<')[0].trim()}</span>
          <span className={styles.date}>{formatDistanceToNow(date, { addSuffix: true })}</span>
        </div>
        <h4 className={styles.subject}>{subject}</h4>
        <p className={styles.snippet}>{email.snippet}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="ghost" size="icon-sm" onClick={(e) => handleAction(e, 'Mark as read')} title="Mark as read">
          <MailOpen size={16} />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={(e) => handleAction(e, 'Archive')} title="Archive">
          <Archive size={16} />
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={(e) => handleAction(e, 'Delete')} title="Delete">
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
};