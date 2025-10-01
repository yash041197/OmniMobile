import { useQuery } from '@tanstack/react-query';

import { getSystemHealth } from '../endpoints/admin/system/health_GET.schema';
import { getEngagementAnalytics } from '../endpoints/admin/analytics/engagement_GET.schema';
import { getPerformanceAnalytics } from '../endpoints/admin/analytics/performance_GET.schema';
import { getSecurityAlerts } from '../endpoints/admin/security/alerts_GET.schema';

export const ADMIN_SYSTEM_HEALTH_QUERY_KEY = 'adminSystemHealth' as const;
export const ADMIN_ENGAGEMENT_ANALYTICS_QUERY_KEY = 'adminEngagementAnalytics' as const;
export const ADMIN_PERFORMANCE_METRICS_QUERY_KEY = 'adminPerformanceMetrics' as const;
export const ADMIN_SECURITY_ALERTS_QUERY_KEY = 'adminSecurityAlerts' as const;

/**
 * React Query hook to fetch system health metrics.
 * Refreshes every 30 seconds.
 */
export const useSystemHealth = () => {
  return useQuery({
    queryKey: [ADMIN_SYSTEM_HEALTH_QUERY_KEY],
    queryFn: getSystemHealth,
    refetchInterval: 30 * 1000, // 30 seconds
  });
};

/**
 * React Query hook to fetch user engagement analytics.
 * Refreshes every 5 minutes.
 */
export const useEngagementAnalytics = () => {
  return useQuery({
    queryKey: [ADMIN_ENGAGEMENT_ANALYTICS_QUERY_KEY],
    queryFn: getEngagementAnalytics,
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook to fetch application performance metrics.
 * Refreshes every 5 minutes.
 */
export const usePerformanceMetrics = () => {
  return useQuery({
    queryKey: [ADMIN_PERFORMANCE_METRICS_QUERY_KEY],
    queryFn: getPerformanceAnalytics,
    refetchInterval: 5 * 60 * 1000, // 5 minutes
  });
};

/**
 * React Query hook to fetch security alerts and suspicious activity.
 * Refreshes every 1 minute.
 */
export const useSecurityAlerts = () => {
  return useQuery({
    queryKey: [ADMIN_SECURITY_ALERTS_QUERY_KEY],
    queryFn: getSecurityAlerts,
    refetchInterval: 60 * 1000, // 1 minute
  });
};