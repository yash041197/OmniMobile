import React from 'react';
import { Navigate } from 'react-router-dom';
import { useFeatureFlags, FEATURE_FLAGS } from '../helpers/useFeatureFlags';
import GoalsPage from './goals';
import { Skeleton } from '../components/Skeleton';
import styles from './goals-redirect.module.css';

/**
 * This component acts as a routing gateway for the goals page.
 * Based on feature flags, it either displays the legacy goals page
 * or redirects the user to the new goals experience within the Productivity Hub.
 * This ensures backward compatibility for existing links and bookmarks.
 */
export default function GoalsRedirectPage() {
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
  const isGoalsTabEnabled = isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB_GOALS_TAB);

  if (isProductivityHubEnabled && isGoalsTabEnabled) {
    return <Navigate to="/productivity?tab=goals" replace />;
  }

  return <GoalsPage />;
}