import { useQuery } from "@tanstack/react-query";
import { getWaitlistStatus } from "../endpoints/waitlist/status_GET.schema";

export const useWaitlistStatus = () => {
  return useQuery({
    queryKey: ["waitlist", "status"],
    queryFn: async () => {
      const result = await getWaitlistStatus();
      if ("error" in result) {
        throw new Error(result.error);
      }
      return result;
    },
  });
};