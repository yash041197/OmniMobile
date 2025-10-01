import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { postLogClientEvent } from '../endpoints/monitoring/logClientEvent_POST.schema';
import { useLocation, Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import styles from './errorMonitoring.module.css';

type ErrorContextData = Record<string, any>;

interface ErrorMonitoringContextType {
  logError: (error: Error, context?: ErrorContextData) => string;
  logPerformance: (metricName: string, duration: number, context?: ErrorContextData) => void;
  logInteraction: (interactionName: string, context?: ErrorContextData) => void;
  sessionId: string;
}

const ErrorMonitoringContext = createContext<ErrorMonitoringContextType | undefined>(undefined);

const generateId = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(36)).join('').substring(0, 21);
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const generateErrorId = (): string => {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(4);
    window.crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

const ErrorMonitoringProviderComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId] = useState(() => generateId());
  const { authState } = useAuth();
  const location = useLocation();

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
      path: location.pathname,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };
  }, [authState, sessionId, location.pathname]);

  const logError = useCallback((error: Error, context: ErrorContextData = {}): string => {
    const errorId = generateErrorId();
    const errorDetails = {
      ...getBaseContext(),
      errorId,
      message: error.message,
      name: error.name,
      stack: error.stack,
      ...context,
    };

    console.error("Logged client error:", error, errorDetails);

    postLogClientEvent({
      eventType: 'client_error',
      details: errorDetails,
    }).catch(e => {
      console.error("FATAL: Failed to send error report to server:", e);
    });

    return errorId;
  }, [getBaseContext]);

  const logPerformance = useCallback(async (metricName: string, duration: number, context: ErrorContextData = {}) => {
    const performanceDetails = {
      ...getBaseContext(),
      metricName,
      duration,
      ...context,
    };
    console.log(`Logged performance metric: ${metricName}`, { duration, context });
    try {
      await postLogClientEvent({
        eventType: 'client_performance',
        details: performanceDetails,
      });
    } catch (e) {
      console.error("Failed to send performance report to server:", e);
    }
  }, [getBaseContext]);

  const logInteraction = useCallback(async (interactionName: string, context: ErrorContextData = {}) => {
    const interactionDetails = {
      ...getBaseContext(),
      interactionName,
      ...context,
    };
    console.log(`Logged user interaction: ${interactionName}`, context);
    try {
      // Note: Using 'client_performance' for interactions as there's no dedicated type yet.
      // This can be adjusted if a new eventType is added.
      await postLogClientEvent({
        eventType: 'client_performance',
        details: interactionDetails,
      });
    } catch (e) {
      console.error("Failed to send interaction log to server:", e);
    }
  }, [getBaseContext]);

  return (
    <ErrorMonitoringContext.Provider value={{ logError, logPerformance, logInteraction, sessionId }}>
      {children}
    </ErrorMonitoringContext.Provider>
  );
};

export const useErrorMonitor = (): ErrorMonitoringContextType => {
  const context = useContext(ErrorMonitoringContext);
  if (!context) {
    throw new Error('useErrorMonitor must be used within an ErrorMonitoringProvider');
  }
  return context;
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorId: string | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  static contextType = ErrorMonitoringContext;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }

  static getDerivedStateFromError(_: Error): ErrorBoundaryState {
    return { hasError: true, errorId: null };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const context = this.context as ErrorMonitoringContextType | undefined;
    if (context) {
      const errorId = context.logError(error, { componentStack: errorInfo.componentStack });
      this.setState({ errorId });
    } else {
      console.error("Uncaught error in ErrorBoundary (context not available):", error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, errorId: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className={styles.fallbackContainer} role="alert">
          <div className={styles.fallbackContent}>
            <AlertTriangle className={styles.fallbackIcon} aria-hidden="true" />
            <h1 className={styles.fallbackTitle}>Something went wrong</h1>
            <p className={styles.fallbackMessage}>
              We're sorry, but an unexpected error occurred. Please try refreshing the page.
            </p>
            {this.state.errorId && (
              <p className={styles.errorId}>Error ID: {this.state.errorId}</p>
            )}
            <div className={styles.fallbackActions}>
              <button onClick={this.handleReset} className={styles.actionButton}>
                <RefreshCw size={16} />
                <span>Try again</span>
              </button>
              <Link to="/dashboard" className={styles.actionButton}>
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const ErrorMonitoringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ErrorMonitoringProviderComponent>
    <ErrorBoundary>
      {children}
    </ErrorBoundary>
  </ErrorMonitoringProviderComponent>
);

export async function withErrorMonitoring<T>(
  operation: () => Promise<T>,
  monitor: ErrorMonitoringContextType,
  metricName: string,
  context: ErrorContextData = {}
): Promise<T> {
  const startTime = performance.now();
  try {
    const result = await operation();
    const duration = performance.now() - startTime;
    monitor.logPerformance(metricName, duration, context);
    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    const errorContext = {
      ...context,
      metricName,
      duration,
    };
    if (error instanceof Error) {
      monitor.logError(error, errorContext);
    } else {
      const unknownError = new Error('An unknown error occurred during monitored operation.');
      monitor.logError(unknownError, { ...errorContext, originalError: String(error) });
    }
    throw error;
  }
}