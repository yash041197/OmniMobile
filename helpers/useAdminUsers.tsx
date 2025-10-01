import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { getUsers, InputType as GetUsersInput } from '../endpoints/admin/users_GET.schema';
import { getAdminStats } from '../endpoints/admin/stats_GET.schema';
import { postUserRole, InputType as UpdateRoleInput } from '../endpoints/admin/user/role_POST.schema';
import { postUserStatus, InputType as UpdateStatusInput } from '../endpoints/admin/user/status_POST.schema';

export const ADMIN_USERS_QUERY_KEY = 'adminUsers' as const;
export const ADMIN_STATS_QUERY_KEY = 'adminStats' as const;

/**
 * React Query hook to fetch a paginated and filterable list of users.
 * @param filters - The filters for pagination, search, role, and status.
 */
export const useAdminUsers = (filters: GetUsersInput) => {
  return useQuery({
    queryKey: [ADMIN_USERS_QUERY_KEY, filters],
    queryFn: () => getUsers(filters),
    placeholderData: (previousData) => previousData,
  });
};

/**
 * React Query hook to fetch platform statistics for the admin dashboard.
 */
export const useAdminStats = () => {
  return useQuery({
    queryKey: [ADMIN_STATS_QUERY_KEY],
    queryFn: getAdminStats,
  });
};

/**
 * React Query mutation hook to update a user's role.
 * Invalidates the admin users list on success.
 */
export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateRoleInput) => postUserRole(data),
    onSuccess: (data) => {
      toast.success(`Successfully updated role for ${data.user.displayName}.`);
      queryClient.invalidateQueries({ queryKey: [ADMIN_USERS_QUERY_KEY] });
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Failed to update role: ${errorMessage}`);
      console.error("useUpdateUserRole mutation failed:", error);
    },
  });
};

/**
 * React Query mutation hook to update a user's status (active/inactive).
 * Invalidates the admin users list and platform stats on success.
 */
export const useUpdateUserStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateStatusInput) => postUserStatus(data),
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [ADMIN_USERS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ADMIN_STATS_QUERY_KEY] });
    },
    onError: (error: unknown) => {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Failed to update status: ${errorMessage}`);
      console.error("useUpdateUserStatus mutation failed:", error);
    },
  });
};