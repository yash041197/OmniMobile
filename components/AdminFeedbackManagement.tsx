import React, { useState, useMemo } from 'react';
import { useDebounce } from '../helpers/useDebounce';
import { formatDistanceToNow } from 'date-fns';
import { ShieldAlert, Inbox, Search, ChevronsUpDown } from 'lucide-react';
import { useAdminFeedback, useUpdateFeedbackStatus } from '../helpers/useAdminFeedback';
import { feedbackStatuses } from '../endpoints/admin/feedback_GET.schema';
import { Skeleton } from './Skeleton';
import { Badge } from './Badge';
import { Button } from './Button';
import styles from './AdminFeedbackManagement.module.css';

const AdminFeedbackManagementSkeleton: React.FC = () => (
  <div className={styles.card}>
    <div className={styles.header}>
      <Skeleton style={{ height: '2rem', width: '250px' }} />
      <Skeleton style={{ height: '1.25rem', width: '350px' }} />
    </div>
    <div className={styles.filters}>
      <Skeleton style={{ height: '2.5rem', width: '100%' }} />
    </div>
    <div className={styles.tableContainer}>
      {[...Array(5)].map((_, i) => (
        <div key={i} className={styles.skeletonRow}>
          <div className={styles.skeletonRowContent}>
            <Skeleton style={{ height: '1.25rem', width: '60%' }} />
            <Skeleton style={{ height: '1rem', width: '80%' }} />
          </div>
          <Skeleton style={{ height: '1.5rem', width: '100px', borderRadius: 'var(--radius-full)' }} />
        </div>
      ))}
    </div>
  </div>
);

const StatusSelector: React.FC<{
  currentStatus: string;
  ticketId: string;
  isUpdating: boolean;
  onUpdate: (status: typeof feedbackStatuses[number]) => void;
}> = ({ currentStatus, onUpdate, isUpdating }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'new': return 'default';
      case 'in_progress': return 'secondary';
      case 'resolved': return 'success';
      case 'closed': return 'outline';
      default: return 'default';
    }
  };

  return (
    <div className={styles.statusSelector}>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} disabled={isUpdating}>
        <Badge variant={getStatusVariant(currentStatus)} className={styles.statusBadge}>
          {currentStatus.replace('_', ' ')}
        </Badge>
        <ChevronsUpDown size={14} />
      </Button>
      {isOpen && (
        <div className={styles.statusDropdown}>
          {feedbackStatuses.map(status => (
            <button
              key={status}
              className={styles.statusOption}
              onClick={() => {
                onUpdate(status);
                setIsOpen(false);
              }}
            >
              <Badge variant={getStatusVariant(status)}>{status.replace('_', ' ')}</Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminFeedbackManagement: React.FC<{ className?: string }> = ({ className }) => {
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: '' });
  const debouncedSearch = useDebounce(filters.search, 500);

  const queryFilters = useMemo(() => ({ ...filters, search: debouncedSearch }), [filters, debouncedSearch]);

  const { data, isLoading, isError, error, isFetching } = useAdminFeedback(queryFilters);
  const updateStatusMutation = useUpdateFeedbackStatus();

  const handleStatusUpdate = (ticketId: string, status: typeof feedbackStatuses[number]) => {
    updateStatusMutation.mutate({ ticketId, status });
  };

  if (isLoading) {
    return <AdminFeedbackManagementSkeleton />;
  }

  if (isError) {
    return (
      <div className={`${styles.card} ${styles.errorState} ${className || ''}`}>
        <ShieldAlert className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load feedback</h3>
        <p className={styles.errorMessage}>{error.message}</p>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${className || ''}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>User Feedback Submissions</h2>
        <p className={styles.description}>
          Review, manage, and respond to feedback submitted by users.
        </p>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrapper}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by Ticket ID, email, or subject..."
            className={styles.searchInput}
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
          />
        </div>
        {/* TODO: Add dropdown filters for status, priority, etc. */}
      </div>

      <div className={styles.tableContainer}>
        {data?.data && data.data.length > 0 ? (
          data.data.map(item => (
            <div key={item.ticketId} className={styles.ticketRow}>
              <div className={styles.ticketInfo}>
                <div className={styles.ticketSubject}>
                  <span>{item.subject}</span>
                  <Badge variant="outline">{item.ticketId}</Badge>
                </div>
                <div className={styles.ticketMeta}>
                  <span>by <strong>{item.user.displayName}</strong> ({item.user.email})</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
              <div className={styles.ticketActions}>
                <Badge>{item.priority}</Badge>
                <StatusSelector
                  currentStatus={item.status}
                  ticketId={item.ticketId}
                  isUpdating={updateStatusMutation.isPending && updateStatusMutation.variables?.ticketId === item.ticketId}
                  onUpdate={(newStatus) => handleStatusUpdate(item.ticketId, newStatus)}
                />
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <Inbox size={48} className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>No Feedback Found</p>
            <p className={styles.emptyDescription}>
              There are no feedback submissions matching your current filters.
            </p>
          </div>
        )}
      </div>
      
      {data && data.pagination.totalPages > 1 && (
        <div className={styles.pagination}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={filters.page <= 1 || isFetching}
          >
            Previous
          </Button>
          <span>Page {data.pagination.currentPage} of {data.pagination.totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={filters.page >= data.pagination.totalPages || isFetching}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};