import React, { useState, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { ShieldAlert, Users, Search, ChevronsUpDown, MoreHorizontal, UserCheck, UserX, Shield, ShieldOff, Lock, Unlock } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '../helpers/useAuth';
import { useDebounce } from '../helpers/useDebounce';
import { useAdminUsers, useAdminStats, useUpdateUserRole, useUpdateUserStatus } from '../helpers/useAdminUsers';
import { UserDetails, UserStatus } from '../endpoints/admin/users_GET.schema';
import { UserRole } from '../helpers/schema';

import { Skeleton } from './Skeleton';
import { Badge } from './Badge';
import { Button } from './Button';
import { StatCard } from './StatCard';
import { ConfirmationDialog } from './ConfirmationDialog';
import { Spinner } from './Spinner';

import styles from './AdminUserManagement.module.css';

const AdminUserManagementSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.statsGrid}>
      {[...Array(4)].map((_, i) => (
        <div key={i} className={styles.statCardSkeleton}>
          <Skeleton style={{ height: '2.5rem', width: '2.5rem', borderRadius: 'var(--radius)' }} />
          <div className={styles.statCardContentSkeleton}>
            <Skeleton style={{ height: '1.25rem', width: '80px' }} />
            <Skeleton style={{ height: '0.8rem', width: '120px' }} />
          </div>
        </div>
      ))}
    </div>
    <div className={styles.card}>
      <div className={styles.header}>
        <Skeleton style={{ height: '2rem', width: '250px' }} />
        <Skeleton style={{ height: '1.25rem', width: '350px' }} />
      </div>
      <div className={styles.filters}>
        <Skeleton style={{ height: '2.5rem', flex: '1' }} />
        <Skeleton style={{ height: '2.5rem', width: '120px' }} />
        <Skeleton style={{ height: '2.5rem', width: '120px' }} />
      </div>
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              {[...Array(5)].map((_, i) => <th key={i}><Skeleton style={{ height: '1rem', width: '80%' }} /></th>)}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                {[...Array(5)].map((_, j) => <td key={j}><Skeleton style={{ height: '1.25rem', width: '90%' }} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

const UserStatusBadge: React.FC<{ status: UserStatus }> = ({ status }) => {
  const statusMap: Record<UserStatus, { variant: 'success' | 'warning' | 'destructive', text: string }> = {
    active: { variant: 'success', text: 'Active' },
    inactive: { variant: 'warning', text: 'Inactive' },
    locked: { variant: 'destructive', text: 'Locked' },
  };
  const { variant, text } = statusMap[status] || { variant: 'warning', text: 'Unknown' };
  return <Badge variant={variant}>{text}</Badge>;
};

const UserRoleBadge: React.FC<{ role: string }> = ({ role }) => {
  const variant = role === 'admin' ? 'secondary' : 'outline';
  return <Badge variant={variant}>{role}</Badge>;
};

const ActionMenu: React.FC<{ user: UserDetails }> = ({ user }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogState, setDialogState] = useState<{ type: 'role' | 'status'; isOpen: boolean; targetValue?: any }>({ type: 'role', isOpen: false });
  
  const updateUserRole = useUpdateUserRole();
  const updateUserStatus = useUpdateUserStatus();

  const newRole = user.role === 'admin' ? 'user' : 'admin';
  const isPending = updateUserRole.isPending || updateUserStatus.isPending;

  const handleRoleChange = () => {
    updateUserRole.mutate({ userId: user.id, newRole: newRole as UserRole }, {
      onSuccess: () => setDialogState({ type: 'role', isOpen: false }),
    });
  };

  const handleStatusChange = (newStatus: UserStatus) => {
    updateUserStatus.mutate({ userId: user.id, status: newStatus }, {
      onSuccess: () => setDialogState({ type: 'status', isOpen: false }),
    });
  };

  const getStatusAction = () => {
    switch (user.status) {
      case 'active': return { action: 'inactive', label: 'Deactivate', icon: <UserX size={16} /> };
      case 'inactive': return { action: 'active', label: 'Activate', icon: <UserCheck size={16} /> };
      case 'locked': return { action: 'active', label: 'Unlock', icon: <Unlock size={16} /> };
      default: return null;
    }
  };
  const statusAction = getStatusAction();

  return (
    <>
      <div className={styles.actionMenuContainer}>
        <Button variant="ghost" size="icon-sm" onClick={() => setIsOpen(!isOpen)}>
          <MoreHorizontal size={16} />
        </Button>
        {isOpen && (
          <div className={styles.actionMenu}>
            <button className={styles.actionMenuItem} onClick={() => { setIsOpen(false); setDialogState({ type: 'role', isOpen: true }); }}>
              {user.role === 'admin' ? <ShieldOff size={16} /> : <Shield size={16} />}
              <span>{user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}</span>
            </button>
            {statusAction && (
              <button className={styles.actionMenuItem} onClick={() => { setIsOpen(false); setDialogState({ type: 'status', isOpen: true, targetValue: statusAction.action }); }}>
                {statusAction.icon}
                <span>{statusAction.label}</span>
              </button>
            )}
          </div>
        )}
      </div>
      <ConfirmationDialog
        isOpen={dialogState.isOpen && dialogState.type === 'role'}
        onOpenChange={(open) => !open && setDialogState({ ...dialogState, isOpen: false })}
        title={`Confirm Role Change`}
        description={`Are you sure you want to change ${user.displayName}'s role to ${newRole}?`}
        confirmText={`Change to ${newRole}`}
        onConfirm={handleRoleChange}
        isConfirming={isPending}
        variant={newRole === 'user' ? 'destructive' : 'primary'}
      />
      <ConfirmationDialog
        isOpen={dialogState.isOpen && dialogState.type === 'status'}
        onOpenChange={(open) => !open && setDialogState({ ...dialogState, isOpen: false })}
        title={`Confirm Status Change`}
        description={`Are you sure you want to ${statusAction?.label.toLowerCase()} the account for ${user.displayName}?`}
        confirmText={statusAction?.label || 'Confirm'}
        onConfirm={() => handleStatusChange(dialogState.targetValue)}
        isConfirming={isPending}
        variant={statusAction?.action === 'inactive' ? 'destructive' : 'primary'}
      />
    </>
  );
};

const FilterDropdown: React.FC<{
  label: string;
  options: readonly string[];
  value: string | undefined;
  onChange: (value: string) => void;
}> = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className={styles.filterDropdownContainer}>
      <Button variant="outline" onClick={() => setIsOpen(!isOpen)}>
        {value ? `${label}: ${value}` : label}
        <ChevronsUpDown size={14} />
      </Button>
      {isOpen && (
        <div className={styles.filterDropdown}>
          <button className={styles.filterOption} onClick={() => { onChange(''); setIsOpen(false); }}>All</button>
          {options.map(option => (
            <button key={option} className={styles.filterOption} onClick={() => { onChange(option); setIsOpen(false); }}>
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminUserManagement: React.FC<{ className?: string }> = ({ className }) => {
  const { authState } = useAuth();
  const [filters, setFilters] = useState({ page: 1, pageSize: 10, search: '', role: undefined as UserRole | undefined, status: undefined as UserStatus | undefined });
  const debouncedSearch = useDebounce(filters.search, 500);

  const queryFilters = useMemo(() => ({ ...filters, search: debouncedSearch }), [filters, debouncedSearch]);

  const { data: stats, isLoading: isLoadingStats } = useAdminStats();
  const { data: usersData, isLoading: isLoadingUsers, isError, error, isFetching } = useAdminUsers(queryFilters);

  if (authState.type === 'loading' || isLoadingUsers || isLoadingStats) {
    return <AdminUserManagementSkeleton />;
  }

  if (authState.type !== 'authenticated' || authState.user.role !== 'admin') {
    return null;
  }

  if (isError) {
    return (
      <div className={`${styles.card} ${styles.errorState} ${className || ''}`}>
        <ShieldAlert className={styles.errorIcon} />
        <h3 className={styles.errorTitle}>Failed to load users</h3>
        <p className={styles.errorMessage}>{error.message}</p>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.statsGrid}>
        <StatCard icon="users" value={stats?.totalUsers.toString() ?? '...'} label="Total Users" />
        <StatCard icon="trending" value={stats?.recentRegistrations.toString() ?? '...'} label="New Users (7d)" />
        <StatCard icon="star" value={stats?.usersByRole.admin.toString() ?? '...'} label="Admin Users" />
        <StatCard icon="zap" value={stats?.usersByStatus.active.toString() ?? '...'} label="Active Users" />
      </div>

      <div className={styles.card}>
        <div className={styles.header}>
          <h2 className={styles.title}>User Management</h2>
          <p className={styles.description}>
            View, manage, and update user roles and account statuses.
          </p>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchWrapper}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className={styles.searchInput}
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
            />
          </div>
          <FilterDropdown
            label="Role"
            options={['admin', 'user']}
            value={filters.role}
            onChange={(role) => setFilters(prev => ({ ...prev, role: role as UserRole | undefined, page: 1 }))}
          />
          <FilterDropdown
            label="Status"
            options={['active', 'inactive', 'locked']}
            value={filters.status}
            onChange={(status) => setFilters(prev => ({ ...prev, status: status as UserStatus | undefined, page: 1 }))}
          />
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>Subscription</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {usersData?.users && usersData.users.length > 0 ? (
                usersData.users.map(user => (
                  <tr key={user.id}>
                    <td data-label="User">
                      <div className={styles.userCell}>
                        <img src={user.avatarUrl || `https://avatar.vercel.sh/${user.email}.svg`} alt={user.displayName} className={styles.avatar} />
                        <div>
                          <div className={styles.displayName}>{user.displayName}</div>
                          <div className={styles.email}>{user.email}</div>
                        </div>
                        <UserRoleBadge role={user.role} />
                      </div>
                    </td>
                    <td data-label="Status"><UserStatusBadge status={user.status} /></td>
                    <td data-label="Subscription">
                      <div className={styles.subscriptionCell}>
                        <span>{user.subscriptionPlan || 'Free'}</span>
                        <Badge variant={user.subscriptionStatus === 'active' ? 'success' : 'outline'}>
                          {user.subscriptionStatus || 'N/A'}
                        </Badge>
                      </div>
                    </td>
                    <td data-label="Last Login">
                      {user.lastLogin ? formatDistanceToNow(new Date(user.lastLogin), { addSuffix: true }) : 'Never'}
                    </td>
                    <td data-label="Actions">
                      <ActionMenu user={user} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className={styles.emptyState}>
                    No users found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {usersData && usersData.pagination.totalPages > 1 && (
          <div className={styles.pagination}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
              disabled={filters.page <= 1 || isFetching}
            >
              Previous
            </Button>
            <span>Page {usersData.pagination.page} of {usersData.pagination.totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
              disabled={filters.page >= usersData.pagination.totalPages || isFetching}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};