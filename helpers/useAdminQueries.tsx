import { useQuery } from "@tanstack/react-query";
import {
  getAuditLogs,
  InputType as AuditLogsInput,
} from "../endpoints/admin/security/audit_logs_GET.schema";
import {
  getActiveSessions,
  InputType as ActiveSessionsInput,
} from "../endpoints/admin/sessions/management_GET.schema";
import { getAccessPermissions } from "../endpoints/admin/access/permissions_GET.schema";
import { getRateLimits } from "../endpoints/admin/security/rate_limits_GET.schema";

export const useAdminAuditLogs = (params: AuditLogsInput) => {
  return useQuery({
    queryKey: ["admin", "auditLogs", params],
    queryFn: () => getAuditLogs(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
};

export const useAdminActiveSessions = (params: ActiveSessionsInput) => {
  return useQuery({
    queryKey: ["admin", "activeSessions", params],
    queryFn: () => getActiveSessions(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
};

export const useAdminAccessPermissions = () => {
  return useQuery({
    queryKey: ["admin", "accessPermissions"],
    queryFn: () => getAccessPermissions(),
    staleTime: Infinity, // This data is static and doesn't need frequent refetching
    retry: false,
  });
};

export const useAdminRateLimits = () => {
  return useQuery({
    queryKey: ["admin", "rateLimits"],
    queryFn: () => getRateLimits(),
    staleTime: Infinity, // This data is static and doesn't need frequent refetching
    retry: false,
  });
};