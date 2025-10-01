import React, { useState } from 'react';
import { useConsent } from '../helpers/useConsent';
import { consentTypes, consentDetails } from '../helpers/consentConstants';
import { Button } from './Button';
import { Switch } from './Switch';
import { Skeleton } from './Skeleton';
import { Separator } from './Separator';
import { toast } from 'sonner';
import { AlertTriangle, Shield, Eye, Settings } from 'lucide-react';
import styles from './ConsentManagement.module.css';

export const ConsentManagement = () => {
  const { consents, isLoading, hasConsent, updateConsent, isUpdating, showConsentDialog } = useConsent();
  const [updatingConsent, setUpdatingConsent] = useState<string | null>(null);

  const handleToggleConsent = async (consentType: string, currentValue: boolean) => {
    setUpdatingConsent(consentType);
    try {
      const newConsents: Record<string, boolean> = {};
      consentTypes.forEach(type => {
        newConsents[type] = type === consentType ? !currentValue : hasConsent(type);
      });
      await updateConsent(newConsents as any);
    } catch (error) {
      toast.error('Failed to update consent. Please try again.');
    } finally {
      setUpdatingConsent(null);
    }
  };

  const handleWithdrawAll = async () => {
    try {
      const allWithdrawn: Record<string, boolean> = {};
      consentTypes.forEach(type => {
        allWithdrawn[type] = false;
      });
      await updateConsent(allWithdrawn as any);
      toast.success('All AI feature consents have been withdrawn.');
    } catch (error) {
      toast.error('Failed to withdraw consents. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <Skeleton style={{ width: '200px', height: '2rem' }} />
          <Skeleton style={{ width: '300px', height: '1rem' }} />
        </div>
        <div className={styles.content}>
          {[1, 2, 3].map(i => (
            <div key={i} className={styles.consentItem}>
              <div className={styles.consentInfo}>
                <Skeleton style={{ width: '150px', height: '1.5rem' }} />
                <Skeleton style={{ width: '250px', height: '1rem' }} />
              </div>
              <Skeleton style={{ width: '42px', height: '24px' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <Shield className={styles.icon} />
          <h2 className={styles.title}>AI Features & Data Processing</h2>
        </div>
        <p className={styles.description}>
          Control how your data is processed for AI-powered features. You can withdraw consent at any time.
        </p>
        {consents?.version && (
          <div className={styles.versionInfo}>
            <span className={styles.versionLabel}>Privacy Policy Version:</span>
            <span className={styles.versionValue}>{consents.version}</span>
          </div>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.consentList}>
          {consentTypes.map((type, index) => {
            const isCurrentlyConsented = hasConsent(type);
            const isCurrentlyUpdating = updatingConsent === type;
            const details = consentDetails[type];

            return (
              <React.Fragment key={type}>
                <div className={styles.consentItem}>
                  <div className={styles.consentInfo}>
                    <div className={styles.consentHeader}>
                      <h3 className={styles.consentTitle}>{details.title}</h3>
                      <div className={styles.statusBadge} data-granted={isCurrentlyConsented}>
                        {isCurrentlyConsented ? 'Granted' : 'Withdrawn'}
                      </div>
                    </div>
                    <p className={styles.consentDescription}>{details.description}</p>
                  </div>
                  <Switch
                    checked={isCurrentlyConsented}
                    onCheckedChange={() => handleToggleConsent(type, isCurrentlyConsented)}
                    disabled={isCurrentlyUpdating || isUpdating}
                  />
                </div>
                {index < consentTypes.length - 1 && <Separator />}
              </React.Fragment>
            );
          })}
        </div>

        <div className={styles.actions}>
          <div className={styles.actionGroup}>
            <Button
              variant="outline"
              onClick={showConsentDialog}
              disabled={isUpdating}
            >
              <Eye className={styles.actionIcon} />
              View Detailed Explanations
            </Button>
            <Button
              variant="outline"
              onClick={() => window.open('/privacy', '_blank')}
            >
              <Settings className={styles.actionIcon} />
              Privacy Policy
            </Button>
          </div>

          <div className={styles.dangerZone}>
            <div className={styles.dangerHeader}>
              <AlertTriangle className={styles.warningIcon} />
              <h3 className={styles.dangerTitle}>Withdraw All Consents</h3>
            </div>
            <p className={styles.dangerDescription}>
              This will disable all AI-powered features. You can re-enable them individually later.
            </p>
            <Button
              variant="destructive"
              onClick={handleWithdrawAll}
              disabled={isUpdating || consentTypes.every(type => !hasConsent(type))}
            >
              Withdraw All AI Consents
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};