import { useMutation } from "@tanstack/react-query";
import {
  postSchedulingSuggestions,
  InputType,
  OutputType,
} from "../endpoints/ai/scheduling_suggestions_POST.schema";

export const useSchedulingSuggestions = () => {
  return useMutation<OutputType, Error, InputType>({
    mutationFn: (variables) => postSchedulingSuggestions(variables),
  });
};