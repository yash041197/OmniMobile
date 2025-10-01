import React from 'react';
import { Navigate } from 'react-router-dom';
import { useFeatureFlags, FEATURE_FLAGS } from '../helpers/useFeatureFlags';
import CalendarPage from './calendar';
import { Skeleton } from '../components/Skeleton';
import styles from './calendar-redirect.module.css';

/**
 * This component acts as a routing gateway for the calendar.
 * Based on feature flags, it either displays the legacy calendar page
 * or redirects the user to the new calendar experience within the Productivity Hub.
 * This ensures backward compatibility for existing links and bookmarks.
 */
export default function CalendarRedirectPage() {
  const { isFeatureEnabled } = useFeatureFlags();

  // The useFeatureFlags hook depends on the auth state. We need a loading state
  // to prevent a flash of the old page before the redirect happens.
  // We can't check authState directly here, but the feature flag will be false
  // until the user is authenticated and evaluated. A simple loading skeleton
  // provides a better UX than a blank screen or content flash.
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    // Give a moment for feature flags to be evaluated based on auth state.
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
  const isCalendarTabEnabled = isFeatureEnabled(FEATURE_FLAGS.PRODUCTIVITY_HUB_CALENDAR_TAB);

  if (isProductivityHubEnabled && isCalendarTabEnabled) {
    return <Navigate to="/productivity/calendar" replace />;
  }

  return <CalendarPage />;
}