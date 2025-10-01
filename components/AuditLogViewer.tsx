import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { Search, Download, ShieldAlert, FileWarning, UserCog, LogIn, History as HistoryIcon } from 'lucide-react';
import { toast } from 'sonner';

import { useDebounce } from '../helpers/useDebounce';
import { OutputType as AuditLogsOutput } from '../endpoints/admin/security/audit_logs_GET.schema';
import { Skeleton } from './Skeleton';
import { Button } from './Button';
import { Badge } from './Badge';

import styles from './AuditLogViewer.module.css';

interface AuditLogViewerProps {
  data: AuditLogsOutput | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
}

const AuditLogViewerSkeleton: React.FC = () => (
  <div className={styles.card}>
    <div className={styles.header}>
      <Skeleton style={{ height: '2rem', width: '250px' }} />
      <Skeleton style={{ height: '1.25rem', width: '350px' }} />
    </div>
    <div className={styles.filters}>
      <Skeleton style={{ height: '2.5rem', flex: '1' }} />
      <Skeleton style={{ height: '2.5rem', width: '120px' }} />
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

const ActionBadge: React.FC<{ action: string }> = ({ action }) => {
  let variant: 'default' | 'destructive' | 'warning' | 'secondary' = 'default';
  if (action.includes('FAILURE') || action.includes('LOCKOUT')) {
    variant = 'destructive';
  } else if (action.includes('CHANGE') || action.includes('UPDATE')) {
    variant = 'warning';
  } else if (action.includes('LOGIN') || action.includes('SESSION')) {
    variant = 'secondary';
  }
  return <Badge variant={variant}>{action}</Badge>;
};

const ActionIcon: React.FC<{ action: string }> = ({ action }) => {
  if (action.includes('FAILURE') || action.includes('LOCKOUT')) {
    return <FileWarning size={16} className={styles.iconDestructive} />;
  }
  if (action.includes('CHANGE') || action.includes('UPDATE')) {
    return <UserCog size={16} className={styles.iconWarning} />;
  }
  if (action.includes('LOGIN') || action.includes('SESSION')) {
    return <LogIn size={16} className={styles.iconSecondary} />;
  }
  return <HistoryIcon size={16} className={styles.iconDefault} />;
};

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({
  data,
  isLoading,
  isError,
  error,
  isFetching
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 500);

  const filteredLogs = useMemo(() => {
    if (!data?.logs) return [];
    if (!debouncedSearch) return data.logs;
    const lowercasedFilter = debouncedSearch.toLowerCase();
    return data.logs.filter(log =>
      log.email.toLowerCase().includes(lowercasedFilter) ||
      log.displayName.toLowerCase().includes(lowercasedFilter) ||
      log.action.toLowerCase().includes(lowercasedFilter) ||
      log.description.toLowerCase().includes(lowercasedFilter) ||
      log.ipAddress?.toLowerCase().includes(lowercasedFilter)
    );
  }, [data?.logs, debouncedSearch]);

  const handleExport = () => {
    if (!filteredLogs || filteredLogs.length === 0) {
      toast.warning("No logs to export.");
      return;
    }
    const headers = "Timestamp,User,Email,Action,Description,IP Address,User Agent\n";
    const csvContent = filteredLogs.map(log =>
      [
        `"${format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}"`,
        `"${log.displayName}"`,
        `"${log.email}"`,
        `"${log.action}"`,
        `"${log.description.replace(/"/g, '""')}"`,
        `"${log.ipAddress || 'N/A'}"`,
        `"${log.userAgent || 'N/A'}"`
      ].join(',')
    ).join('\n');

    const blob = new Blob([headers + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `audit_logs_${new Date().toISOString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Logs exported successfully.");
  };

  if (isLoading && !data) {
    return <AuditLogViewerSkeleton />;
  }

  if (isError) {
    return (
      <div className={`${styles.card} ${styles.errorState}`}>
        <ShieldAlert className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load audit logs</h3>
        <p className={styles.errorMessage}>{error instanceof Error ? error.message : 'An unknown error occurred.'}</p>
      </div>
    );
  }

  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Audit Logs</h2>
        <p className={styles.description}>
          Monitor all security-related events and user actions across the application.
        </p>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search logs by user, action, IP..."
            className={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" onClick={handleExport} disabled={!filteredLogs || filteredLogs.length === 0}>
          <Download size={16} />
          Export
        </Button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Event</th>
              <th>User</th>
              <th>Details</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map(log => (
                <tr key={log.id}>
                  <td data-label="Event">
                    <div className={styles.eventCell}>
                      <ActionIcon action={log.action} />
                      <ActionBadge action={log.action} />
                    </div>
                  </td>
                  <td data-label="User">
                    <div className={styles.userCell}>
                      <div className={styles.displayName}>{log.displayName}</div>
                      <div className={styles.email}>{log.email}</div>
                    </div>
                  </td>
                  <td data-label="Details">
                    <div className={styles.detailsCell}>
                      <p className={styles.descriptionText}>{log.description}</p>
                      {log.ipAddress && <Badge variant="outline">IP: {log.ipAddress}</Badge>}
                    </div>
                  </td>
                  <td data-label="Timestamp">
                    {format(new Date(log.timestamp), 'MMM d, yyyy, h:mm a')}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className={styles.emptyState}>
                  No audit logs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {data && data.pagination.total > 0 && (
        <div className={styles.pagination}>
          <span>Showing {data.pagination.limit} of {data.pagination.total} entries</span>
        </div>
      )}
    </div>
  );
};