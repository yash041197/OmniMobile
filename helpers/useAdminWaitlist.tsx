import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminWaitlist,
  InputType as WaitlistInput,
} from "../endpoints/admin/waitlist_GET.schema";
import { postAdminWaitlistExport } from "../endpoints/admin/waitlist/export_POST.schema";
import { toast } from "sonner";

export const useAdminWaitlistData = (params: WaitlistInput) => {
  return useQuery({
    queryKey: ["admin", "waitlist", params],
    queryFn: () => getAdminWaitlist(params),
    placeholderData: (previousData) => previousData,
    retry: false,
  });
};

export const useExportWaitlist = () => {
  return useMutation<string, Error, void>({
    mutationFn: () => postAdminWaitlistExport(),
    onSuccess: () => {
      toast.success("Export started", {
        description: "Your CSV file is being downloaded.",
      });
    },
    onError: (error) => {
      toast.error("Export failed", {
        description: error.message || "Could not export waitlist data.",
      });
    },
  });
};