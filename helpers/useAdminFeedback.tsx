import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAdminFeedback, InputType as GetFeedbackInput } from '../endpoints/admin/feedback_GET.schema';
import { postUpdateFeedbackStatus, InputType as UpdateStatusInput } from '../endpoints/admin/update_feedback_status_POST.schema';
import { toast } from 'sonner';

export const ADMIN_FEEDBACK_QUERY_KEY = 'adminFeedback' as const;

export const useAdminFeedback = (filters: GetFeedbackInput) => {
  return useQuery({
    queryKey: [ADMIN_FEEDBACK_QUERY_KEY, filters],
    queryFn: () => getAdminFeedback(filters),
    placeholderData: (previousData) => previousData,
  });
};

export const useUpdateFeedbackStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateStatusInput) => postUpdateFeedbackStatus(data),
    onSuccess: (data, variables) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [ADMIN_FEEDBACK_QUERY_KEY] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });
};