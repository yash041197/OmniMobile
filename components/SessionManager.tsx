import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Monitor, Smartphone, ShieldAlert, PowerOff } from 'lucide-react';

import { useTerminateSession } from '../helpers/useAdminSecurity';
import { OutputType as SessionManagementOutput } from '../endpoints/admin/sessions/management_GET.schema';
import { Skeleton } from './Skeleton';
import { Button } from './Button';
import { ConfirmationDialog } from './ConfirmationDialog';

import styles from './SessionManager.module.css';

interface SessionManagerProps {
  data: SessionManagementOutput | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
}

const SessionManagerSkeleton: React.FC = () => (
  <div className={styles.card}>
    <div className={styles.header}>
      <Skeleton style={{ height: '2rem', width: '250px' }} />
      <Skeleton style={{ height: '1.25rem', width: '350px' }} />
    </div>
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            {[...Array(4)].map((_, i) => <th key={i}><Skeleton style={{ height: '1rem', width: '80%' }} /></th>)}
          </tr>
        </thead>
        <tbody>
          {[...Array(5)].map((_, i) => (
            <tr key={i}>
              {[...Array(4)].map((_, j) => <td key={j}><Skeleton style={{ height: '1.25rem', width: '90%' }} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const DeviceIcon: React.FC<{ deviceInfo: string | null }> = ({ deviceInfo }) => {
  const info = deviceInfo?.toLowerCase() || '';
  if (info.includes('mobile') || info.includes('iphone') || info.includes('android')) {
    return <Smartphone size={20} />;
  }
  return <Monitor size={20} />;
};

export const SessionManager: React.FC<SessionManagerProps> = ({
  data,
  isLoading,
  isError,
  error,
  isFetching
}) => {
  const [dialogState, setDialogState] = useState<{ isOpen: boolean; session?: any }>({ isOpen: false });
  const terminateSession = useTerminateSession();

  const handleTerminate = () => {
    if (dialogState.session) {
      terminateSession.mutate({ sessionId: dialogState.session.sessionId }, {
        onSuccess: () => {
          setDialogState({ isOpen: false });
        },
        onError: () => {
          // Error toast is handled in the hook
          setDialogState({ isOpen: false });
        }
      });
    }
  };

  if (isLoading && !data) {
    return <SessionManagerSkeleton />;
  }

  if (isError) {
    return (
      <div className={`${styles.card} ${styles.errorState}`}>
        <ShieldAlert className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load sessions</h3>
        <p className={styles.errorMessage}>{error instanceof Error ? error.message : 'An unknown error occurred.'}</p>
      </div>
    );
  }

  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <>
      <div className={styles.card}>
        <div className={styles.header}>
          <h2 className={styles.title}>Active Sessions</h2>
          <p className={styles.description}>
            Monitor and manage all active user sessions in real-time.
          </p>
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Device & IP</th>
                <th>Last Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.sessions && data.sessions.length > 0 ? (
                data.sessions.map(session => (
                  <tr key={session.sessionId}>
                    <td data-label="User">
                      <div className={styles.userCell}>
                        <div className={styles.displayName}>{session.displayName}</div>
                        <div className={styles.email}>{session.email}</div>
                      </div>
                    </td>
                    <td data-label="Device & IP">
                      <div className={styles.deviceCell}>
                        <DeviceIcon deviceInfo={session.deviceInfo} />
                        <div>
                          <div className={styles.deviceInfo}>{session.deviceInfo || 'Unknown Device'}</div>
                          <div className={styles.ipAddress}>{session.ipAddress || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                    <td data-label="Last Active">
                      {formatDistanceToNow(new Date(session.lastAccessed), { addSuffix: true })}
                    </td>
                    <td data-label="Actions">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDialogState({ isOpen: true, session })}
                        disabled={terminateSession.isPending}
                      >
                        <PowerOff size={14} />
                        Terminate
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className={styles.emptyState}>
                    No active sessions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {data && data.pagination.total > 0 && (
          <div className={styles.pagination}>
            <span>Showing {data.pagination.limit} of {data.pagination.total} sessions</span>
          </div>
        )}
      </div>
      <ConfirmationDialog
        isOpen={dialogState.isOpen}
        onOpenChange={(open) => !open && setDialogState({ isOpen: false })}
        title="Terminate Session"
        description={`Are you sure you want to terminate the session for ${dialogState.session?.displayName}? This will immediately log them out.`}
        confirmText="Terminate"
        onConfirm={handleTerminate}
        isConfirming={terminateSession.isPending}
        variant="destructive"
      />
    </>
  );
};