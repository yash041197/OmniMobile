import { useMutation } from "@tanstack/react-query";
import {
  postMeetingInsights,
  InputType,
  OutputType,
} from "../endpoints/ai/meeting_insights_POST.schema";

export const useAIMeetingInsights = () => {
  return useMutation<OutputType, Error, InputType>({
    mutationFn: (variables) => postMeetingInsights(variables),
  });
};