import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { GMAIL_PROVIDER, GMAIL_MESSAGE_PROVIDER } from './gmailConstants';
import { OAuthPopupMessage } from './oauthPopupMessage';
import { getGmailMessages } from '../endpoints/gmail/messages_GET.schema';
import { postGmailSync } from '../endpoints/gmail/sync_POST.schema';
import { postConnectGmail } from '../endpoints/gmail/connect_POST.schema';
import { postDisconnectGmail } from '../endpoints/gmail/disconnect_POST.schema';

// Check Gmail connection by attempting to fetch 1 message
const checkGmailConnection = async (): Promise<{ isActive: boolean; email?: string } | null> => {
  try {
    const result = await getGmailMessages({ limit: 1 });
    // If successful, we're connected. Extract email from first message if available
    const email = result.messages[0]?.payload?.headers?.find(h => h.name.toLowerCase() === 'delivered-to')?.value;
    return { isActive: true, email };
  } catch (error) {
    // If it fails, we're likely not connected
    console.log('Gmail connection check failed:', error);
    return null;
  }
};

// React Query key for Gmail connection status
export const GMAIL_CONNECTION_QUERY_KEY = ['integrations', GMAIL_PROVIDER, 'connection'] as const;

/**
 * A hook to manage the connection status with Gmail.
 */
export const useGmailConnection = () => {
  const connectionQuery = useQuery({
    queryKey: GMAIL_CONNECTION_QUERY_KEY,
    queryFn: checkGmailConnection,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
    retry: false, // Don't retry failed connection checks
  });

  return {
    connectionQuery,
    isConnected: connectionQuery.data?.isActive ?? false,
    connectionEmail: connectionQuery.data?.email,
  };
};

/**
 * A hook to manage connecting to Gmail.
 */
export const useGmailConnect = () => {
  const queryClient = useQueryClient();

  const connectMutation = useMutation({
    mutationFn: (input: { redirectUrl?: string } = {}) =>
      postConnectGmail(input),
    onSuccess: (data: { authorizeUrl: string }) => {
      handleOAuthPopup(data.authorizeUrl);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to connect Gmail';
      toast.error(`Connection failed: ${message}`);
    },
  });

  const handleOAuthPopup = async (authorizeUrl: string) => {
    // Check if popups are supported
    if (typeof window === "undefined") {
      toast.error("OAuth not supported in this environment");
      return;
    }

    // Open popup window
    const popup = window.open(
      authorizeUrl,
      'gmail-oauth',
      'width=500,height=700,scrollbars=yes,resizable=yes,status=yes,location=yes'
    );

    if (!popup) {
      toast.error('Failed to open OAuth popup. Please allow popups for this site.');
      return;
    }

    // Monitor popup for completion
    const checkClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosed);
        // If popup was closed without success message, it might have been closed manually
        // We'll refresh the connection status to check if it succeeded
        setTimeout(() => {
          queryClient.invalidateQueries({
            queryKey: GMAIL_CONNECTION_QUERY_KEY,
          });
        }, 1000);
      }
    }, 1000);

    // Listen for messages from popup
    const handleMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (event.origin !== window.location.origin) {
        return;
      }

      const message = event.data as OAuthPopupMessage;

      if (
        message.type === "OAUTH_TOKEN_SUCCESS" &&
        message.provider === GMAIL_MESSAGE_PROVIDER
      ) {
        clearInterval(checkClosed);
        popup.close();
        toast.success("Gmail connected successfully!");
        queryClient.invalidateQueries({
          queryKey: GMAIL_CONNECTION_QUERY_KEY,
        });
        window.removeEventListener("message", handleMessage);
      } else if (
        message.type === "OAUTH_ERROR" &&
        message.provider === GMAIL_MESSAGE_PROVIDER
      ) {
        console.error("OAuth error", message);
        clearInterval(checkClosed);
        popup.close();
        toast.error(`Connection failed: ${message.error.message}`);
        window.removeEventListener("message", handleMessage);
      }
    };

    window.addEventListener("message", handleMessage);

    // Cleanup after 5 minutes (timeout)
    setTimeout(
      () => {
        if (!popup.closed) {
          popup.close();
          clearInterval(checkClosed);
          window.removeEventListener("message", handleMessage);
          toast.error("Connection timed out. Please try again.");
        }
      },
      5 * 60 * 1000,
    );
  };

  const handleConnect = (input: { redirectUrl?: string } = {}) => {
    if (connectMutation.isPending) {
      toast.info('Connection is already in progress.');
      return;
    }
    connectMutation.mutate(input);
  };

  return {
    connectMutation,
    handleConnect,
    isConnecting: connectMutation.isPending,
  };
};

/**
 * A hook to manage disconnecting from Gmail.
 */
export const useGmailDisconnect = () => {
  const queryClient = useQueryClient();

  const disconnectMutation = useMutation({
    mutationFn: (connectionId: number) => postDisconnectGmail({ connectionId }),
    onSuccess: () => {
      toast.success('Gmail disconnected successfully');
      // Invalidate connection and email queries
      queryClient.invalidateQueries({ queryKey: GMAIL_CONNECTION_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['emails'] });
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to disconnect Gmail';
      toast.error(`Disconnection failed: ${message}`);
    },
  });

  const handleDisconnect = (connectionId: number) => {
    if (disconnectMutation.isPending) {
      toast.info('Disconnection is already in progress.');
      return;
    }

    if (!connectionId) {
      toast.error('Connection ID is required to disconnect');
      return;
    }

    disconnectMutation.mutate(connectionId);
  };

  return {
    disconnectMutation,
    handleDisconnect,
    isDisconnecting: disconnectMutation.isPending,
  };
};

/**
 * A hook to manage syncing emails from Gmail.
 */
export const useGmailSync = () => {
  const queryClient = useQueryClient();
  const { connectionQuery } = useGmailConnection();

  const syncMutation = useMutation({
    mutationFn: (maxResults?: number) => postGmailSync({ maxResults: maxResults ?? 100 }),
    onMutate: () => {
      const connection = connectionQuery.data;
      if (!connection || !connection.isActive) {
        throw new Error('Gmail is not connected. Please connect your Gmail account first.');
      }
      toast.loading('Syncing Gmail emails...');
    },
    onSuccess: (data) => {
      toast.success(`Sync complete! ${data.syncedCount} emails synced.`);
      // Invalidate queries related to emails to refetch new data
      queryClient.invalidateQueries({ queryKey: ['emails'] });
      queryClient.invalidateQueries({ queryKey: ['gmail', 'messages'] });
    },
    onError: (error) => {
      if (error instanceof Error) {
        toast.error(`Sync failed: ${error.message}`);
      } else {
        toast.error('An unknown error occurred during sync.');
      }
    },
  });

  const handleSync = (maxResults?: number) => {
    const connection = connectionQuery.data;
    if (!connection || !connection.isActive) {
      toast.error('Gmail is not connected. Please connect your Gmail account first to sync emails.');
      return;
    }

    if (syncMutation.isPending) {
      toast.info('Sync is already in progress.');
      return;
    }

    syncMutation.mutate(maxResults);
  };

  return {
    syncMutation,
    handleSync,
    isSyncing: syncMutation.isPending,
    isConnected: connectionQuery.data?.isActive ?? false,
    isCheckingConnection: connectionQuery.isFetching,
  };
};

/**
 * A hook to fetch Gmail messages with pagination and search support.
 */
export const useGmailMessages = (params?: {
  limit?: number;
  pageToken?: string;
  query?: string;
  labelIds?: string[];
}) => {
  const { isConnected } = useGmailConnection();

  return useQuery({
    queryKey: ['gmail', 'messages', params],
    queryFn: () => getGmailMessages(params || {}),
    enabled: isConnected,
    staleTime: 2 * 60 * 1000, // 2 minutes
    placeholderData: (previousData) => previousData,
  });
};