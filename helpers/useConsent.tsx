import React, { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getConsent, ConsentMap } from '../endpoints/user/consent_GET.schema';
import { postConsent, UpdateConsentInput } from '../endpoints/user/consent_POST.schema';
import { useAuth } from './useAuth';
import { ConsentDialog } from '../components/ConsentDialog';
import { toast } from 'sonner';
import { consentTypes, ConsentType, consentDetails, LATEST_CONSENT_VERSION } from './consentConstants';

type ConsentContextType = {
  consents: ConsentMap | undefined;
  isLoading: boolean;
  hasConsent: (type: ConsentType) => boolean;
  updateConsent: (consents: UpdateConsentInput['consents']) => Promise<void>;
  isUpdating: boolean;
  showConsentDialog: () => void;
};

const ConsentContext = createContext<ConsentContextType | undefined>(undefined);

export const CONSENT_QUERY_KEY = ['user', 'consent'];

export const ConsentProvider = ({ children }: { children: ReactNode }) => {
  const { authState } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setDialogOpen] = useState(false);

  const isAuthenticated = authState.type === 'authenticated';

  const { data: consents, isLoading, isError } = useQuery({
    queryKey: CONSENT_QUERY_KEY,
    queryFn: getConsent,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (isAuthenticated && !isLoading && !isError && consents) {
      const needsConsent = consents.version !== LATEST_CONSENT_VERSION || consentTypes.some(type => consents[type] === undefined);
      if (needsConsent) {
        setDialogOpen(true);
      }
    }
  }, [isAuthenticated, isLoading, isError, consents]);

  const { mutateAsync: updateConsentMutation, isPending: isUpdating } = useMutation({
    mutationFn: (newConsents: UpdateConsentInput['consents']) => postConsent({ consents: newConsents, version: LATEST_CONSENT_VERSION }),
    onSuccess: () => {
      toast.success('Your privacy preferences have been updated.');
      queryClient.invalidateQueries({ queryKey: CONSENT_QUERY_KEY });
      setDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Failed to update preferences.');
    },
  });

  const hasConsent = useCallback((type: ConsentType): boolean => {
    if (!isAuthenticated || !consents) {
      return false;
    }
    return consents[type] === true && consents.version === LATEST_CONSENT_VERSION;
  }, [isAuthenticated, consents]);

  const updateConsent = async (newConsents: UpdateConsentInput['consents']) => {
    await updateConsentMutation(newConsents);
  };

  const showConsentDialog = () => {
    if (isAuthenticated) {
      setDialogOpen(true);
    } else {
      toast.error("You must be logged in to manage your privacy settings.");
    }
  };

  const value = {
    consents,
    isLoading,
    hasConsent,
    updateConsent,
    isUpdating,
    showConsentDialog,
  };

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {isAuthenticated && (
        <ConsentDialog
          isOpen={isDialogOpen}
          onOpenChange={setDialogOpen}
          currentConsents={consents}
          onSubmit={updateConsent}
          isSubmitting={isUpdating}
          isInitialConsent={!consents || consents.version !== LATEST_CONSENT_VERSION}
        />
      )}
    </ConsentContext.Provider>
  );
};

export const useConsent = (): ConsentContextType => {
  const context = useContext(ConsentContext);
  if (context === undefined) {
    throw new Error('useConsent must be used within a ConsentProvider');
  }
  return context;
};

// Re-export from consentConstants for backward compatibility
export { consentTypes, consentDetails };
export type { ConsentType };