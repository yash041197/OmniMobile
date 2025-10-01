import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getAuditLogs, InputType as GetAuditLogsInput } from '../endpoints/admin/security/audit_logs_GET.schema';
import { getActiveSessions, InputType as GetActiveSessionsInput } from '../endpoints/admin/sessions/management_GET.schema';
import { getAccessPermissions } from '../endpoints/admin/access/permissions_GET.schema';
import { getRateLimits } from '../endpoints/admin/security/rate_limits_GET.schema';

// Query Keys
export const ADMIN_AUDIT_LOGS_QUERY_KEY = 'adminAuditLogs' as const;
export const ADMIN_ACTIVE_SESSIONS_QUERY_KEY = 'adminActiveSessions' as const;
export const ADMIN_ACCESS_PERMISSIONS_QUERY_KEY = 'adminAccessPermissions' as const;
export const ADMIN_RATE_LIMITS_QUERY_KEY = 'adminRateLimits' as const;

/**
 * React Query hook to fetch paginated security audit logs.
 * Refreshes every 30 seconds for near real-time monitoring.
 * @param params - Pagination parameters (limit, offset).
 */
export const useAuditLogs = (params: GetAuditLogsInput) => {
  return useQuery({
    queryKey: [ADMIN_AUDIT_LOGS_QUERY_KEY, params],
    queryFn: () => getAuditLogs(params),
    placeholderData: (previousData) => previousData,
    refetchInterval: 30 * 1000, // 30 seconds
  });
};

/**
 * React Query hook to fetch paginated active user sessions.
 * Refreshes every 30 seconds.
 * @param params - Pagination parameters (limit, offset).
 */
export const useSessionManagement = (params: GetActiveSessionsInput) => {
  return useQuery({
    queryKey: [ADMIN_ACTIVE_SESSIONS_QUERY_KEY, params],
    queryFn: () => getActiveSessions(params),
    placeholderData: (previousData) => previousData,
    refetchInterval: 30 * 1000, // 30 seconds
  });
};

/**
 * React Query hook to fetch the application's Role-Based Access Control (RBAC) configuration.
 * This data is treated as static and cached indefinitely.
 */
export const useAccessPermissions = () => {
  return useQuery({
    queryKey: [ADMIN_ACCESS_PERMISSIONS_QUERY_KEY],
    queryFn: getAccessPermissions,
    staleTime: Infinity, // This data is static configuration
  });
};

/**
 * React Query hook to fetch the application's API rate limiting configuration.
 * This data is treated as static and cached indefinitely.
 */
export const useRateLimits = () => {
  return useQuery({
    queryKey: [ADMIN_RATE_LIMITS_QUERY_KEY],
    queryFn: getRateLimits,
    staleTime: Infinity, // This data is static configuration
  });
};

// NOTE: The following mutation hooks are placeholders.
// The corresponding backend endpoints (e.g., for terminating sessions,
// updating permissions, or adjusting rate limits) have not been provided.
// They are included to fulfill the request structure but will not function
// without the necessary API endpoints.

/**
 * [Placeholder] React Query mutation hook to terminate a user session.
 * Invalidates the active sessions list on success.
 */
export const useTerminateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { sessionId: string }) => {
      // This is a placeholder. An actual endpoint call would be made here.
      // e.g., return postTerminateSession(data);
      console.warn('useTerminateSession is a placeholder and does not call a real endpoint.');
      await new Promise(resolve => setTimeout(resolve, 500));
      return { message: `Session ${data.sessionId} terminated successfully.` };
    },
    onSuccess: (data, variables) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [ADMIN_ACTIVE_SESSIONS_QUERY_KEY] });
      console.log(`Session termination for ${variables.sessionId} simulated.`);
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Failed to terminate session: ${errorMessage}`);
      console.error("useTerminateSession mutation failed:", error);
    },
  });
};

/**
 * [Placeholder] React Query mutation hook to update role-based permissions.
 * Invalidates the access permissions query on success.
 */
export const useUpdatePermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { /* PermissionUpdatePayload */ }) => {
      // This is a placeholder. An actual endpoint call would be made here.
      // e.g., return postUpdatePermissions(data);
      console.warn('useUpdatePermissions is a placeholder and does not call a real endpoint.');
      await new Promise(resolve => setTimeout(resolve, 500));
      return { message: 'Permissions updated successfully.' };
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [ADMIN_ACCESS_PERMISSIONS_QUERY_KEY] });
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Failed to update permissions: ${errorMessage}`);
      console.error("useUpdatePermissions mutation failed:", error);
    },
  });
};

/**
 * [Placeholder] React Query mutation hook to adjust rate limiting settings.
 * Invalidates the rate limits query on success.
 */
export const useAdjustRateLimits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { /* RateLimitUpdatePayload */ }) => {
      // This is a placeholder. An actual endpoint call would be made here.
      // e.g., return postAdjustRateLimits(data);
      console.warn('useAdjustRateLimits is a placeholder and does not call a real endpoint.');
      await new Promise(resolve => setTimeout(resolve, 500));
      return { message: 'Rate limits adjusted successfully.' };
    },
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [ADMIN_RATE_LIMITS_QUERY_KEY] });
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Failed to adjust rate limits: ${errorMessage}`);
      console.error("useAdjustRateLimits mutation failed:", error);
    },
  });
};