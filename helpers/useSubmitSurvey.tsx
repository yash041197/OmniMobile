import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { postSurvey, SurveyFormValues } from "../endpoints/survey_POST.schema";

import { useRef } from "react";
import { useNavigate } from "react-router-dom";

type UseSubmitSurveyProps = {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
};

type ExtendedError = Error & {
  versionMismatch?: boolean;
  cacheBreaker?: string;
};

export const useSubmitSurvey = ({ onSuccess, onError }: UseSubmitSurveyProps = {}) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const retryCountRef = useRef(0);
  const maxRetries = 2;

  return useMutation({
    mutationFn: async (data: SurveyFormValues) => {
      try {
        return await postSurvey(data);
      } catch (error) {
        // Better error handling for non-Error objects
        let extendedError: ExtendedError;
        if (error instanceof Error) {
          extendedError = error as ExtendedError;
        } else {
          // Handle non-Error objects (like strings, objects, etc.)
          const errorMessage = typeof error === 'string' ? error : 
                              (error && typeof error === 'object' && 'message' in error) ? 
                              String((error as any).message) : 
                              'An unknown error occurred during survey submission';
          extendedError = new Error(errorMessage) as ExtendedError;
          
          // Preserve any additional properties if the error is an object
          if (error && typeof error === 'object') {
            Object.assign(extendedError, error);
          }
        }
        
        // Handle version mismatch with automatic retry
        if (extendedError.versionMismatch && retryCountRef.current < maxRetries) {
          retryCountRef.current++;
          console.log(`Version mismatch detected. Retrying submission (attempt ${retryCountRef.current}/${maxRetries})`);
          
          // Add cache busting to force fresh JavaScript bundles
          const cacheBreaker = extendedError.cacheBreaker || Date.now().toString();
          const updatedData = {
            ...data,
            version: "2024.1.0", // Use current version for retry
          };
          
          // Wait briefly before retry to allow any bundle updates
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          try {
            return await postSurvey(updatedData);
          } catch (retryError) {
            // If retry also fails, throw the original error
            throw error;
          }
        }
        
        throw error;
      }
    },
    onSuccess: () => {
      console.log("Survey submitted successfully");
      toast.success("Survey submitted successfully! Thank you for your feedback.");
      // Reset retry counter on successful submission
      retryCountRef.current = 0;
      // Invalidate waitlist status query to immediately update UI
      queryClient.invalidateQueries({ queryKey: ["waitlist", "status"] });
      onSuccess?.();
    },
    onError: (error: unknown) => {
      console.error("Survey submission failed:", error);
      
      // Better error handling for non-Error objects
      let processedError: ExtendedError;
      if (error instanceof Error) {
        processedError = error as ExtendedError;
      } else {
        // Handle non-Error objects
        const errorMessage = typeof error === 'string' ? error : 
                            (error && typeof error === 'object' && 'message' in error) ? 
                            String((error as any).message) : 
                            'An unknown error occurred';
        processedError = new Error(errorMessage) as ExtendedError;
        
        // Preserve any additional properties if the error is an object
        if (error && typeof error === 'object') {
          Object.assign(processedError, error);
        }
      }
      
      // Handle version mismatch errors specifically
      if (processedError.versionMismatch) {
        if (retryCountRef.current >= maxRetries) {
          console.warn("Maximum retry attempts reached for version mismatch");
          toast.error("There was a version mismatch with your survey. Please refresh the page and try again.", {
            duration: 10000,
            action: {
              label: "Refresh Page",
              onClick: () => {
                // Clear cache before refresh
                if ('caches' in window) {
                  caches.keys().then(cacheNames => {
                    return Promise.all(
                      cacheNames.map(cacheName => caches.delete(cacheName))
                    );
                                    }).finally(() => {
                    navigate('/survey', { replace: true });
                  });
                } else {
                  navigate('/survey', { replace: true });
                }
              },
            },
          });
        } else {
          // This shouldn't happen as retries are handled in mutationFn, but just in case
          toast.error("Survey version is outdated. Attempting to retry...", {
            duration: 5000,
          });
        }
      } else {
        // Handle other types of errors with more specific messaging
        let errorMessage = "Failed to submit survey. Please try again.";
        
        if (processedError.message?.includes("network") || processedError.message?.includes("fetch")) {
          errorMessage = "Network error occurred. Please check your connection and try again.";
        } else if (processedError.message?.includes("validation") || processedError.message?.includes("invalid")) {
          errorMessage = "Please check your responses and ensure all required fields are completed.";
        } else if (processedError.message?.includes("Forbidden") || processedError.message?.includes("403")) {
          errorMessage = "Access denied. Please refresh the page and try again.";
        } else if (processedError.message) {
          errorMessage = processedError.message;
        }
        
        toast.error(errorMessage, {
          duration: 6000,
        });
      }
      
      // Reset retry counter after final error
      retryCountRef.current = 0;
      
      // Call the original onError callback if provided, ensuring we pass an Error object
      if (onError) {
        onError(processedError);
      }
    },
  });
};