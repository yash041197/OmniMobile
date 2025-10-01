import React from 'react';
import { Helmet } from 'react-helmet';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../helpers/useAuth';
import { AdminDashboard } from '../components/AdminDashboard';
import { AdminSecurityCenter } from '../components/AdminSecurityCenter';
import { AdminUserManagement } from '../components/AdminUserManagement';
import { AdminFeedbackManagement } from '../components/AdminFeedbackManagement';
import { AdminAccountManagement } from '../components/AdminAccountManagement';
import { Skeleton } from '../components/Skeleton';
import styles from './settings.admin.module.css';

const SettingsAdminPage = () => {
  const { authState } = useAuth();

  const renderContent = () => {
    if (authState.type === 'loading') {
      return (
        <div className={styles.container}>
          <div className={styles.header}>
            <Skeleton style={{ height: '2rem', width: '200px', marginBottom: 'var(--spacing-2)' }} />
            <Skeleton style={{ height: '1.25rem', width: '400px' }} />
          </div>
          <Skeleton style={{ height: '300px', width: '100%' }} />
          <Skeleton style={{ height: '400px', width: '100%', marginTop: 'var(--spacing-8)' }} />
          <Skeleton style={{ height: '300px', width: '100%', marginTop: 'var(--spacing-8)' }} />
          <Skeleton style={{ height: '200px', width: '100%', marginTop: 'var(--spacing-8)' }} />
        </div>
      );
    }

    if (authState.type !== 'authenticated' || authState.user.role !== 'admin') {
      return (
        <div className={styles.accessDenied}>
          <ShieldAlert size={48} className={styles.accessDeniedIcon} />
          <h2 className={styles.accessDeniedTitle}>Access Denied</h2>
          <p className={styles.accessDeniedText}>
            You do not have the necessary permissions to view this page. This area is restricted to administrators only.
          </p>
        </div>
      );
    }

      return (
        <div className={styles.container}>
          <div className={styles.header}>
            <h2 className={styles.title}>Admin Control Center</h2>
            <p className={styles.subtitle}>
              Comprehensive system monitoring, security management, user administration, and support tools.
            </p>
          </div>
          
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>System Health & Analytics</h3>
              <p className={styles.sectionDescription}>Real-time system monitoring and performance metrics</p>
            </div>
            <AdminDashboard />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Security & Access Control</h3>
              <p className={styles.sectionDescription}>Monitor security events and manage access permissions</p>
            </div>
            <AdminSecurityCenter />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>User Management</h3>
              <p className={styles.sectionDescription}>Manage user accounts, roles, and permissions</p>
            </div>
            <AdminUserManagement />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Support Tools</h3>
              <p className={styles.sectionDescription}>Handle user feedback and account recovery</p>
            </div>
            <div className={styles.supportTools}>
              <AdminFeedbackManagement />
              <AdminAccountManagement />
            </div>
          </section>
        </div>
      );
  };

  return (
    <>
      <Helmet>
        <title>Admin - Settings</title>
        <meta name="description" content="Administrator settings for Omni Personal Assistant." />
      </Helmet>
      {renderContent()}
    </>
  );
};

export default SettingsAdminPage;