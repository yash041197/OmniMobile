import React from 'react';
import { Navigate } from 'react-router-dom';
import { useFeatureFlags, FEATURE_FLAGS } from '../helpers/useFeatureFlags';
import DashboardPage from './dashboard';
import { Skeleton } from '../components/Skeleton';
import styles from './dashboard-redirect.module.css';

/**
 * This component acts as a routing gateway for the main dashboard.
 * Based on feature flags, it either displays the legacy dashboard page
 * or redirects the user to the new overview experience within the Productivity Hub.
 * This ensures backward compatibility for existing links and bookmarks.
 */
export default function DashboardRedirectPage() {
  const { isFeatureEnabled } = useFeatureFlags();

  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <div className={styles.loadingContainer}>
        <Skeleton style={{ height: '80vh', width: '100%' }} />
      </div>
    );
  }

  const isProductivityHubEnabled = isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB);
  const isOverviewTabEnabled = isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB_OVERVIEW_TAB);

  if (isProductivityHubEnabled && isOverviewTabEnabled) {
    return <Navigate to="/productivity/overview" replace />;
  }

  return <DashboardPage />;
}