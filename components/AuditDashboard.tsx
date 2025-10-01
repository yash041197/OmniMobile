import React, { useState, useMemo } from 'react';
import { useAuditLogs, AuditLogFilters } from '../helpers/useAuditLogs';
import { Selectable } from 'kysely';
import { AuditLogs, Users } from '../helpers/schema';
import { format } from 'date-fns';
import { Search, FileDown, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { Skeleton } from './Skeleton';
import styles from './AuditDashboard.module.css';

type EnrichedAuditLog = Selectable<AuditLogs> & { user?: Pick<Selectable<Users>, 'displayName' | 'email'> };

const AuditLogRow: React.FC<{ log: EnrichedAuditLog }> = ({ log }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <tr className={styles.logRow} onClick={() => setIsExpanded(!isExpanded)}>
        <td>{format(new Date(log.createdAt), 'MMM d, yyyy HH:mm:ss')}</td>
        <td>{log.user?.displayName || 'System'}</td>
        <td>{log.eventCategory}</td>
        <td>{log.eventType}</td>
        <td>{log.ipAddress || 'N/A'}</td>
      </tr>
      {isExpanded && (
        <tr className={styles.detailsRow}>
          <td colSpan={5}>
            <div className={styles.detailsContent}>
              <h4>Details</h4>
              <pre>{JSON.stringify(log.details, null, 2)}</pre>
              <div className={styles.metaDetails}>
                <span><strong>User Agent:</strong> {log.userAgent || 'N/A'}</span>
                <span><strong>Source:</strong> {log.eventSource || 'N/A'}</span>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

const AuditDashboardSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Skeleton style={{ height: '2.5rem', width: '200px' }} />
      <div className={styles.actions}>
        <Skeleton style={{ height: '2.5rem', width: '250px' }} />
        <Skeleton style={{ height: '2.5rem', width: '100px' }} />
      </div>
    </div>
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            {[...Array(5)].map((_, i) => (
              <th key={i}><Skeleton style={{ height: '1rem' }} /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(10)].map((_, i) => (
            <tr key={i}>
              {[...Array(5)].map((_, j) => (
                <td key={j}><Skeleton style={{ height: '1rem' }} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className={styles.pagination}>
      <Skeleton style={{ height: '2rem', width: '150px' }} />
      <div className={styles.paginationControls}>
        <Skeleton style={{ height: '2rem', width: '50px' }} />
        <Skeleton style={{ height: '2rem', width: '50px' }} />
      </div>
    </div>
  </div>
);

export const AuditDashboard: React.FC<{ className?: string }> = ({ className }) => {
  const [filters, setFilters] = useState<AuditLogFilters>({ page: 1, limit: 20 });
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isFetching, error } = useAuditLogs(filters);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, searchQuery, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (data?.totalPages ?? 1)) {
      setFilters(prev => ({ ...prev, page: newPage }));
    }
  };

  const logs = data?.logs ?? [];
  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.currentPage ?? 1;

  if (isFetching && !data) {
    return <AuditDashboardSkeleton />;
  }

  if (error) {
    return <div className={styles.error}>Error loading audit logs: {error.message}</div>;
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>Audit Logs</h1>
        <div className={styles.actions}>
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <Search className={styles.searchIcon} size={18} />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </form>
          <button className={styles.exportButton} disabled>
            <FileDown size={16} />
            Export
          </button>
        </div>
      </div>

      {/* TODO: Add advanced filtering UI */}

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Category</th>
              <th>Event Type</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {logs.length > 0 ? (
              logs.map(log => <AuditLogRow key={log.id} log={log} />)
            ) : (
              <tr>
                <td colSpan={5} className={styles.noResults}>No audit logs found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span className={styles.pageInfo}>
          Page {currentPage} of {totalPages}
        </span>
        <div className={styles.paginationControls}>
          <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1}>
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};