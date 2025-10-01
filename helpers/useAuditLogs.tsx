import { useQuery } from '@tanstack/react-query';
import { getAdminAuditLogs, InputType as AuditLogFilters } from '../endpoints/admin/audit-logs_GET.schema';

export { type AuditLogFilters };

export const AUDIT_LOGS_QUERY_KEY = 'adminAuditLogs';

/**
 * A React Query hook for fetching audit logs with filtering and pagination.
 *
 * @param filters - The filters to apply to the query, including page, limit, and search query.
 * @returns The result of the useQuery hook, providing audit log data, loading state, and error information.
 */
export const useAuditLogs = (filters: AuditLogFilters) => {
  return useQuery({
    queryKey: [AUDIT_LOGS_QUERY_KEY, filters],
    queryFn: () => getAdminAuditLogs(filters),
    placeholderData: (previousData) => previousData,
    retry: 1,
  });
};