import { useQuery, useMutation, useQueryClient, UseQueryResult, UseMutationResult } from "@tanstack/react-query";
import { Selectable } from "kysely";
import { CalendarEvents } from "./schema";
import { getTodayEvents } from "../endpoints/calendar/events/today_GET.schema";
import { getWeekEvents, InputType as WeekEventsInput } from "../endpoints/calendar/events/week_GET.schema";
import { postMeetingInsights, InputType as MeetingInsightsInput, OutputType as MeetingInsightsOutput } from "../endpoints/ai/meeting_insights_POST.schema";
import { postSchedulingSuggestions, InputType as SchedulingSuggestionsInput, OutputType as SchedulingSuggestionsOutput } from "../endpoints/ai/scheduling_suggestions_POST.schema";
import { startOfWeek } from "date-fns";
import { formatDateToYYYYMMDD } from "./timeUtils";

// --- Query Keys ---

export const CALENDAR_QUERY_KEYS = {
  all: ['calendar'] as const,
  events: () => [...CALENDAR_QUERY_KEYS.all, 'events'] as const,
  todayEvents: () => [...CALENDAR_QUERY_KEYS.events(), 'today'] as const,
  weekEvents: (weekOf: Date) => {
    const weekStart = startOfWeek(weekOf, { weekStartsOn: 1 });
    return [...CALENDAR_QUERY_KEYS.events(), 'week', formatDateToYYYYMMDD(weekStart)] as const;
  },
};

// --- Data Fetching Hooks ---

/**
 * Fetches calendar events for the current day.
 * Caches data for 5 minutes.
 */
export const useTodayEvents = (
  options?: { enabled?: boolean }
): UseQueryResult<Selectable<CalendarEvents>[], Error> => {
  return useQuery({
    queryKey: CALENDAR_QUERY_KEYS.todayEvents(),
    queryFn: () => getTodayEvents(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
  });
};

/**
 * Fetches calendar events for a specific week.
 * @param weekOf - A date within the desired week. The hook normalizes it to the start of the week.
 * @param options - Optional React Query options.
 */
export const useWeekEvents = (
  weekOf: Date,
  options?: { enabled?: boolean }
): UseQueryResult<Selectable<CalendarEvents>[], Error> => {
  return useQuery({
    queryKey: CALENDAR_QUERY_KEYS.weekEvents(weekOf),
    queryFn: () => getWeekEvents({ weekOf: formatDateToYYYYMMDD(weekOf) }),
    staleTime: 1000 * 60 * 15, // 15 minutes
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
  });
};

// --- AI-Powered Mutation Hooks ---

/**
 * A mutation to get AI-powered insights (preparation, scheduling, conflicts) for a given set of events.
 */
export const useMeetingInsights = (): UseMutationResult<MeetingInsightsOutput, Error, MeetingInsightsInput> => {
  return useMutation({
    mutationFn: (variables: MeetingInsightsInput) => postMeetingInsights(variables),
    onError: (error) => {
      console.error("Error fetching meeting insights:", error);
      // Optionally, show a toast notification here
    },
  });
};

/**
 * A mutation to get AI-powered scheduling suggestions based on meeting requirements and user's calendar.
 */
export const useSchedulingSuggestions = (): UseMutationResult<SchedulingSuggestionsOutput, Error, SchedulingSuggestionsInput> => {
  return useMutation({
    mutationFn: (variables: SchedulingSuggestionsInput) => postSchedulingSuggestions(variables),
    onError: (error) => {
      console.error("Error fetching scheduling suggestions:", error);
      // Optionally, show a toast notification here
    },
  });
};

/**
 * A hook to invalidate all calendar event queries.
 * Useful after creating, updating, or deleting an event to force a refetch.
 */
export const useInvalidateCalendarEvents = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: CALENDAR_QUERY_KEYS.events() });
    console.log("Invalidated all calendar event queries.");
  };
};