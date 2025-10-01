import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postRespondEvent, InputType as RespondEventInput } from "../endpoints/calendar/events/respond_POST.schema";

// React Query key for all calendar data
export const CALENDAR_QUERY_KEY = ["calendar", "events"] as const;

/**
 * React Query mutation hook for responding to a calendar event invitation.
 * Handles API call and invalidates calendar queries on success to refresh the UI.
 *
 * @returns A mutation object from React Query.
 */
export const useRespondToEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RespondEventInput) => postRespondEvent(data),
    onSuccess: () => {
      // Invalidate all queries related to calendar events to refetch and update the UI
      queryClient.invalidateQueries({ queryKey: CALENDAR_QUERY_KEY });
    },
    onError: (error: Error) => {
      console.error("Failed to respond to event:", error);
      // Error handling can be done in the component using the mutation's `onError` callback
    },
  });
};