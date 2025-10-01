import React from 'react';
import { Wifi, WifiOff, RefreshCw, LogOut, Loader2 } from 'lucide-react';
import { useGmailConnection, useGmailConnect, useGmailSync } from '../helpers/useGmail';
import { Button } from './Button';
import { Badge } from './Badge';
import { Skeleton } from './Skeleton';
import styles from './GmailConnectionWidget.module.css';

export const GmailConnectionWidget = ({ className }: { className?: string }) => {
  const { connectionQuery, isConnected, connectionEmail } = useGmailConnection();
  const { handleConnect, isConnecting } = useGmailConnect();
  const { handleSync, isSyncing } = useGmailSync();

  const handleDisconnect = () => {
    // NOTE: The useGmailDisconnect hook requires a `connectionId` which is not
    // available from the useGmailConnection hook. This functionality is currently
    // blocked until the necessary data is provided.
    console.warn('Disconnect functionality is not implemented due to missing connectionId.');
    alert('Disconnect functionality is not yet available.');
  };

  if (connectionQuery.isFetching && !connectionQuery.isFetched) {
    return (
      <div className={`${styles.widget} ${className || ''}`}>
        <div className={styles.header}>
          <h3 className={styles.title}>Gmail Integration</h3>
        </div>
        <div className={styles.content}>
          <Skeleton className={styles.skeletonLine} />
          <Skeleton className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.widget} ${className || ''}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>Gmail Integration</h3>
        {isConnected ? (
          <Badge variant="success">Connected</Badge>
        ) : (
          <Badge variant="destructive">Disconnected</Badge>
        )}
      </div>
      <div className={styles.content}>
        {isConnected ? (
          <>
            <div className={styles.connectionInfo}>
              <Wifi className={styles.icon} />
              <p>
                Connected as <span className={styles.email}>{connectionEmail || 'your Gmail account'}</span>
              </p>
            </div>
            <div className={styles.actions}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleSync()}
                disabled={isSyncing}
              >
                {isSyncing ? <Loader2 className={styles.spinner} /> : <RefreshCw />}
                Sync Emails
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDisconnect}
                disabled={true} // Disabled due to missing connectionId
                title="Disconnect functionality is not yet available."
              >
                <LogOut />
                Disconnect
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.connectionInfo}>
              <WifiOff className={styles.icon} />
              <p>Connect your Gmail account to manage emails directly from Omni.</p>
            </div>
            <div className={styles.actions}>
              <Button
                size="sm"
                onClick={() => handleConnect()}
                disabled={isConnecting}
              >
                {isConnecting ? <Loader2 className={styles.spinner} /> : <Wifi />}
                Connect to Gmail
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};