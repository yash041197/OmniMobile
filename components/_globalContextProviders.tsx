import { ReactNode, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "./Tooltip";
import { SonnerToaster } from "./SonnerToaster";
import { ScrollToHashElement } from "./ScrollToHashElement";
import { PwaManifest } from "../helpers/manifest";
import { AuthProvider } from "../helpers/useAuth";
import { CelebrationProvider } from "../helpers/useCelebration";
import { CalendarProvider } from "../helpers/CalendarProvider";
import { FeatureFlagsProvider } from "../helpers/useFeatureFlags";
import { ErrorMonitoringProvider } from "../helpers/errorMonitoring";
import { registerServiceWorker } from "../helpers/serviceWorker";
import { PwaInstallPrompt } from "./PwaInstallPrompt";

const queryClient = new QueryClient();

export const GlobalContextProviders = ({
  children,
}: {
  children: ReactNode;
}) => {
  useEffect(() => {
    // Register service worker on app startup
    registerServiceWorker();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <PwaManifest />
      <ScrollToHashElement />
      <AuthProvider>
        <ErrorMonitoringProvider>
          <FeatureFlagsProvider>
            <CalendarProvider>
              <CelebrationProvider>
                <TooltipProvider>
                  {children}
                  <SonnerToaster />
                  <PwaInstallPrompt />
                </TooltipProvider>
              </CelebrationProvider>
            </CalendarProvider>
          </FeatureFlagsProvider>
        </ErrorMonitoringProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};