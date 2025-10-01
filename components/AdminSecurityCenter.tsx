import React, { useState } from 'react';
import { Shield, History, Users, KeyRound } from 'lucide-react';

import { useAuth } from '../helpers/useAuth';
import { useAuditLogs, useSessionManagement, useAccessPermissions, useRateLimits } from '../helpers/useAdminSecurity';
import { AuditLogViewer } from './AuditLogViewer';
import { SessionManager } from './SessionManager';
import { PermissionsMatrix } from './PermissionsMatrix';
import { Skeleton } from './Skeleton';

import styles from './AdminSecurityCenter.module.css';

type SecurityTab = 'audit' | 'sessions' | 'permissions';

const AdminSecurityCenterSkeleton: React.FC = () => (
  <div className={styles.container}>
    <div className={styles.header}>
      <Skeleton style={{ height: '2.5rem', width: '300px' }} />
      <Skeleton style={{ height: '1.25rem', width: '450px' }} />
    </div>
    <div className={styles.tabs}>
      <Skeleton style={{ height: '2.5rem', width: '120px' }} />
      <Skeleton style={{ height: '2.5rem', width: '120px' }} />
      <Skeleton style={{ height: '2.5rem', width: '120px' }} />
    </div>
    <div className={styles.content}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <Skeleton style={{ height: '1.5rem', width: '200px' }} />
        </div>
        <div className={styles.cardContent}>
          <Skeleton style={{ height: '200px', width: '100%' }} />
        </div>
      </div>
    </div>
  </div>
);

export const AdminSecurityCenter: React.FC<{ className?: string }> = ({ className }) => {
  const { authState } = useAuth();
  const [activeTab, setActiveTab] = useState<SecurityTab>('audit');

  // Centralized hook calls
  const auditLogsQuery = useAuditLogs({ limit: 20, offset: 0 });
  const sessionManagementQuery = useSessionManagement({ limit: 10, offset: 0 });
  const accessPermissionsQuery = useAccessPermissions();
  const rateLimitsQuery = useRateLimits();

  // Compute single loading state
  const isLoading = 
    authState.type === 'loading' ||
    (auditLogsQuery.isFetching && !auditLogsQuery.data) ||
    (sessionManagementQuery.isFetching && !sessionManagementQuery.data) ||
    (accessPermissionsQuery.isFetching && !accessPermissionsQuery.data) ||
    (rateLimitsQuery.isFetching && !rateLimitsQuery.data);

  if (isLoading) {
    return <AdminSecurityCenterSkeleton />;
  }

  if (authState.type !== 'authenticated' || authState.user.role !== 'admin') {
    return null;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'audit':
        return (
          <AuditLogViewer 
            data={auditLogsQuery.data}
            isLoading={auditLogsQuery.isLoading}
            isError={auditLogsQuery.isError}
            error={auditLogsQuery.error}
            isFetching={auditLogsQuery.isFetching}
          />
        );
      case 'sessions':
        return (
          <SessionManager 
            data={sessionManagementQuery.data}
            isLoading={sessionManagementQuery.isLoading}
            isError={sessionManagementQuery.isError}
            error={sessionManagementQuery.error}
            isFetching={sessionManagementQuery.isFetching}
          />
        );
      case 'permissions':
        return (
          <PermissionsMatrix 
            permissionsData={accessPermissionsQuery.data}
            rateLimitsData={rateLimitsQuery.data}
            isLoadingPermissions={accessPermissionsQuery.isLoading}
            isLoadingRateLimits={rateLimitsQuery.isLoading}
            isPermissionsError={accessPermissionsQuery.isError}
            isRateLimitsError={rateLimitsQuery.isError}
            permissionsError={accessPermissionsQuery.error}
            rateLimitsError={rateLimitsQuery.error}
          />
        );
      default:
        return null;
    }
  };

  const tabs: { id: SecurityTab; label: string; icon: React.ReactNode }[] = [
    { id: 'audit', label: 'Audit Logs', icon: <History size={16} /> },
    { id: 'sessions', label: 'Sessions', icon: <Users size={16} /> },
    { id: 'permissions', label: 'Permissions', icon: <KeyRound size={16} /> },
  ];

  return (
    <div className={`${styles.container} ${className || ''}`}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <Shield size={32} />
          <span>Security Center</span>
        </h1>
        <p className={styles.subtitle}>
          Monitor, manage, and secure your application's access and activities.
        </p>
      </div>

      <div className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tabButton} ${activeTab === tab.id ? styles.active : ''}`}
            onClick={() => setActiveTab(tab.id)}
            aria-current={activeTab === tab.id}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.content}>
        {renderTabContent()}
      </div>
    </div>
  );
};