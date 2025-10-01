import React from 'react';
import { Send, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from './Dialog';
import { Button } from './Button';
import styles from './EmailComposeDialog.module.css';

export const EmailComposeDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Compose Email</Button>
      </DialogTrigger>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>Compose New Email</DialogTitle>
          <DialogDescription>
            This feature is not yet available. An endpoint for sending emails is required.
          </DialogDescription>
        </DialogHeader>
        
        <div className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="to" className={styles.label}>To:</label>
            <input id="to" type="email" className={styles.input} placeholder="recipient@example.com" disabled />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="subject" className={styles.label}>Subject:</label>
            <input id="subject" type="text" className={styles.input} placeholder="Email subject" disabled />
          </div>
          <div className={styles.formGroup}>
            <textarea className={styles.textarea} placeholder="Write your message here..." rows={10} disabled></textarea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" disabled>Cancel</Button>
          <Button disabled title="Sending emails is not yet implemented.">
            <Send size={16} />
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};