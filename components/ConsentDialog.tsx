import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from './Dialog';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { Label } from './Label';
import { consentDetails, ConsentType, consentTypes } from '../helpers/consentConstants';
import { ConsentMap } from '../endpoints/user/consent_GET.schema';
import styles from './ConsentDialog.module.css';
import { Loader2 } from 'lucide-react';

type ConsentDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  currentConsents: ConsentMap | undefined;
  onSubmit: (consents: Record<ConsentType, boolean>) => void;
  isSubmitting: boolean;
  isInitialConsent: boolean;
};

export const ConsentDialog = ({
  isOpen,
  onOpenChange,
  currentConsents,
  onSubmit,
  isSubmitting,
  isInitialConsent,
}: ConsentDialogProps) => {
  const [localConsents, setLocalConsents] = useState<Record<ConsentType, boolean>>(() => {
    const initial: Record<ConsentType, boolean> = {} as any;
    consentTypes.forEach(type => {
      initial[type] = currentConsents?.[type] ?? false;
    });
    return initial;
  });

  useEffect(() => {
    const newConsents: Record<ConsentType, boolean> = {} as any;
    consentTypes.forEach(type => {
      newConsents[type] = currentConsents?.[type] ?? false;
    });
    setLocalConsents(newConsents);
  }, [currentConsents, isOpen]);

  const handleToggle = (type: ConsentType) => {
    setLocalConsents(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const handleSelectAll = () => {
    const allSelected: Record<ConsentType, boolean> = {} as any;
    consentTypes.forEach(type => {
      allSelected[type] = true;
    });
    setLocalConsents(allSelected);
  };

  const handleSubmit = () => {
    onSubmit(localConsents);
  };

  return (
    <Dialog open={isOpen} onOpenChange={isInitialConsent ? () => {} : onOpenChange}>
      <DialogContent className={styles.dialogContent}>
        <DialogHeader>
          <DialogTitle>Your Privacy, Your Choice</DialogTitle>
          <DialogDescription>
            {isInitialConsent
              ? "To enhance your experience with AI-powered features, we need your consent to process certain data. Please review and confirm your preferences below. You can change these settings at any time."
              : "Review and update your privacy preferences for our AI-powered features. Your choices will be saved immediately."}
          </DialogDescription>
        </DialogHeader>

        <div className={styles.consentList}>
          {consentTypes.map(type => (
            <div key={type} className={styles.consentItem}>
              <Checkbox
                id={type}
                checked={localConsents[type]}
                onCheckedChange={() => handleToggle(type)}
                disabled={isSubmitting}
              />
              <div className={styles.consentText}>
                <Label htmlFor={type} className={styles.consentTitle}>
                  {consentDetails[type].title}
                </Label>
                <p className={styles.consentDescription}>
                  {consentDetails[type].description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter className={styles.dialogFooter}>
          {isInitialConsent && (
            <Button
              variant="secondary"
              onClick={handleSelectAll}
              disabled={isSubmitting}
            >
              Accept All
            </Button>
          )}
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className={styles.loader} />}
            {isInitialConsent ? 'Confirm Choices' : 'Save Preferences'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};