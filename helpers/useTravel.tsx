import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useState } from "react";
import {
  getTravelGoals,
  InputType as GetTravelGoalsInput,
} from "../endpoints/travel/goals_GET.schema";
import {
  postTravelGoals,
  InputType as CreateTravelGoalInput,
} from "../endpoints/travel/goals_POST.schema";
import {
  postTravelGoalUpdate,
  InputType as UpdateTravelGoalInput,
} from "../endpoints/travel/goal/update_POST.schema";
import {
  postTravelGoalDelete,
  InputType as DeleteTravelGoalInput,
} from "../endpoints/travel/goal/delete_POST.schema";
import {
  postTravelSearchFlights,
  InputType as SearchFlightsInput,
  OutputType as SearchFlightsOutput,
} from "../endpoints/travel/search/flights_POST.schema";
import {
  postTravelSearchHotels,
  InputType as SearchHotelsInput,
  OutputType as SearchHotelsOutput,
} from "../endpoints/travel/search/hotels_POST.schema";
import {
  postTravelSearchPackages,
  InputType as SearchPackagesInput,
  OutputType as SearchPackagesOutput,
} from "../endpoints/travel/search/packages_POST.schema";

export const TRAVEL_GOALS_QUERY_KEY = "travelGoals";
export const TRAVEL_SEARCH_FLIGHTS_QUERY_KEY = "travelSearchFlights";
export const TRAVEL_SEARCH_HOTELS_QUERY_KEY = "travelSearchHotels";
export const TRAVEL_SEARCH_PACKAGES_QUERY_KEY = "travelSearchPackages";

/**
 * Query hook for fetching a user's travel goals.
 * @param filters - Sorting options for the travel goals.
 */
export const useGetTravelGoals = (filters: GetTravelGoalsInput) => {
  return useQuery({
    queryKey: [TRAVEL_GOALS_QUERY_KEY, filters],
    queryFn: () => getTravelGoals(filters),
    placeholderData: (prev) => prev,
  });
};

/**
 * Mutation hook for creating a new travel goal.
 */
export const useCreateTravelGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (newGoal: CreateTravelGoalInput) => postTravelGoals(newGoal),
    onSuccess: () => {
      toast.success("Travel goal created successfully!");
      queryClient.invalidateQueries({ queryKey: [TRAVEL_GOALS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Failed to create travel goal: ${error.message}`);
    },
  });
};

/**
 * Mutation hook for updating an existing travel goal.
 */
export const useUpdateTravelGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updatedGoal: UpdateTravelGoalInput) =>
      postTravelGoalUpdate(updatedGoal),
    onSuccess: () => {
      toast.success("Travel goal updated successfully!");
      queryClient.invalidateQueries({ queryKey: [TRAVEL_GOALS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Failed to update travel goal: ${error.message}`);
    },
  });
};

/**
 * Mutation hook for deleting a travel goal.
 */
export const useDeleteTravelGoal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: DeleteTravelGoalInput) => postTravelGoalDelete(vars),
    onSuccess: () => {
      toast.success("Travel goal deleted successfully!");
      queryClient.invalidateQueries({ queryKey: [TRAVEL_GOALS_QUERY_KEY] });
    },
    onError: (error) => {
      toast.error(`Failed to delete travel goal: ${error.message}`);
    },
  });
};

/**
 * Mutation hook for searching flights.
 * Returns search results in results and provides a mutateAsync function to trigger the search.
 */
export const useSearchFlights = () => {
  const [results, setResults] = useState<SearchFlightsOutput>([]);

  const mutation = useMutation<SearchFlightsOutput, Error, SearchFlightsInput>({
    mutationFn: async (input: SearchFlightsInput) => {
      console.log('Flight search input:', input);
      const result = await postTravelSearchFlights(input);
      console.log('🛠️ [useTravel] Flight search result from API:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('🛠️ [useTravel] Flight search onSuccess called with data:', data);
      setResults(data);
      const flights = Array.isArray(data) ? data : [];
      toast.success(`Found ${flights.length} flight${flights.length !== 1 ? 's' : ''} for your search!`);
      console.log('🛠️ [useTravel] Flight search success - results state updated:', data);
    },
    onError: (error) => {
      console.error('Flight search error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Flight search failed';
      toast.error(`Flight search failed: ${errorMessage}`);
    },
    retry: 1,
  });

  return {
    results,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    // Backward compatibility aliases
    search: mutation.mutateAsync,
    data: results,
  };
};

/**
 * Mutation hook for searching hotels.
 * Returns search results in results and provides a mutateAsync function to trigger the search.
 */
export const useSearchHotels = () => {
  const [results, setResults] = useState<SearchHotelsOutput>([]);

  const mutation = useMutation<SearchHotelsOutput, Error, SearchHotelsInput>({
    mutationFn: async (input: SearchHotelsInput) => {
      console.log('Hotel search input:', input);
      const result = await postTravelSearchHotels(input);
      console.log('🛠️ [useTravel] Hotel search result from API:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('🛠️ [useTravel] Hotel search onSuccess called with data:', data);
      setResults(data);
      const hotels = Array.isArray(data) ? data : [];
      toast.success(`Found ${hotels.length} hotel${hotels.length !== 1 ? 's' : ''} for your search!`);
      console.log('🛠️ [useTravel] Hotel search success - results state updated:', data);
    },
    onError: (error) => {
      console.error('Hotel search error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Hotel search failed';
      toast.error(`Hotel search failed: ${errorMessage}`);
    },
    retry: 1,
  });

  return {
    results,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    // Backward compatibility aliases
    search: mutation.mutateAsync,
    data: results,
  };
};

/**
 * Mutation hook for searching travel packages.
 * Returns search results in results and provides a mutateAsync function to trigger the search.
 */
export const useSearchPackages = () => {
  const [results, setResults] = useState<SearchPackagesOutput>([]);

  const mutation = useMutation<SearchPackagesOutput, Error, SearchPackagesInput>({
    mutationFn: async (input: SearchPackagesInput) => {
      console.log('Package search input:', input);
      const result = await postTravelSearchPackages(input);
      console.log('🛠️ [useTravel] Package search result from API:', result);
      return result;
    },
    onSuccess: (data) => {
      console.log('🛠️ [useTravel] Package search onSuccess called with data:', data);
      setResults(data);
      const packages = Array.isArray(data) ? data : [];
      toast.success(`Found ${packages.length} package${packages.length !== 1 ? 's' : ''} for your search!`);
      console.log('🛠️ [useTravel] Package search success - results state updated:', data);
    },
    onError: (error) => {
      console.error('Package search error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Package search failed';
      toast.error(`Package search failed: ${errorMessage}`);
    },
    retry: 1,
  });

  return {
    results,
    mutateAsync: mutation.mutateAsync,
    isPending: mutation.isPending,
    isError: mutation.isError,
    // Backward compatibility aliases
    search: mutation.mutateAsync,
    data: results,
  };
};