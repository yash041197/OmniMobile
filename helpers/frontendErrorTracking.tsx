import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from 'react';
import {
  postLogClientEvent
} from '../endpoints/monitoring/logClientEvent_POST.schema';
import {
  useAuth
} from './useAuth';

// Frontend-specific ID generation using Web Crypto API
const generateId = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(36)).join('').substring(0, 21);
  }
  // Fallback for environments without Web Crypto API
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Error-specific ID generation for correlation purposes
export const generateErrorId = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(4);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  // Fallback for environments without Web Crypto API
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

type ErrorContext = Record<string, any>;

interface ErrorTrackingContextType {
  logError: (error: Error, context?: ErrorContext) => void;
  logPerformance: (metricName: string, duration: number, context?: Record<string, any>) => void;
  sessionId: string;
}

const ErrorTrackingContext = createContext<ErrorTrackingContextType | undefined>(undefined);

export const ErrorTrackingProvider: React.FC<{
  children: React.ReactNode
}> = ({
  children
}) => {
  const [sessionId] = useState(() => generateId());
  const {
    authState
  } = useAuth();

  const getBaseContext = useCallback(() => {
    const userContext = authState.type === 'authenticated' ? {
      userId: authState.user.id,
      userEmail: authState.user.email
    } : {
      userId: null
    };

    return {
      ...userContext,
      sessionId,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };
  }, [authState, sessionId]);

  const logError = useCallback(async (error: Error, context: ErrorContext = {}) => {
    console.error("Logged client error:", error, context);
    try {
      await postLogClientEvent({
        eventType: 'client_error',
        details: {
          ...getBaseContext(),
          message: error.message,
          name: error.name,
          stack: error.stack,
          ...context,
        },
      });
    } catch (e) {
      console.error("Failed to send error report to server:", e);
    }
  }, [getBaseContext]);

  const logPerformance = useCallback(async (metricName: string, duration: number, context: Record<string, any> = {}) => {
    console.log(`Logged performance metric: ${metricName}`, {
      duration,
      context
    });
    try {
      await postLogClientEvent({
        eventType: 'client_performance',
        details: {
          ...getBaseContext(),
          metricName,
          duration,
          ...context,
        },
      });
    } catch (e) {
      console.error("Failed to send performance report to server:", e);
    }
  }, [getBaseContext]);

  return (
    <ErrorTrackingContext.Provider value={{
      logError,
      logPerformance,
      sessionId
    }}>
      {children}
    </ErrorTrackingContext.Provider>
  );
};

export const useErrorTracker = (): ErrorTrackingContextType => {
  const context = useContext(ErrorTrackingContext);
  if (!context) {
    throw new Error('useErrorTracker must be used within an ErrorTrackingProvider');
  }
  return context;
};

// Export the context for components that need to consume it directly
export { ErrorTrackingContext };
export type { ErrorTrackingContextType };