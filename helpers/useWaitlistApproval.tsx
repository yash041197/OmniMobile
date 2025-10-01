import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  postAdminWaitlistApprove,
  InputType as ApproveInput,
} from "../endpoints/admin/waitlist/approve_POST.schema";

export const useWaitlistApproval = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ApproveInput) => postAdminWaitlistApprove(data),
    onSuccess: (data, variables) => {
      toast.success("User Approved", {
        description: data.message,
      });
      // Invalidate all queries related to the admin waitlist to refresh the data
      queryClient.invalidateQueries({ queryKey: ["admin", "waitlist"] });
    },
    onError: (error: unknown) => {
      let errorMessage = "An unexpected error occurred.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      console.error("Failed to approve user:", error);
      toast.error("Approval Failed", {
        description: errorMessage,
      });
    },
  });
};