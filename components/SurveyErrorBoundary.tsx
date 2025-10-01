import React, { Component, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home, Bug, Copy, Check } from "lucide-react";
import { Button } from "./Button";
import styles from "./SurveyErrorBoundary.module.css";
import { ErrorTrackingContext, ErrorTrackingContextType, generateErrorId } from "../helpers/frontendErrorTracking";

interface Props {
  children: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  retryCount: number;
  isRefreshing: boolean;
  errorId?: string;
  copySuccess: boolean;
}

class SurveyErrorBoundary extends Component<Props, State> {
  private retryTimer?: NodeJS.Timeout;
  private maxRetries = 3;
  private errorTracker?: ErrorTrackingContextType;
  private performanceStart?: number;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      retryCount: 0,
      isRefreshing: false,
      copySuccess: false,
    };
    this.performanceStart = performance.now();
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      errorId: `ERR-${generateErrorId()}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Survey Error Boundary caught an error:", error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Track error with new error tracking system
    this.trackErrorWithNewSystem(error, errorInfo);
    
    // Call onError callback if provided
    this.props.onError?.(error, errorInfo);

    // Auto-retry logic for certain types of errors
    this.attemptAutoRetry(error);
  }

  private trackErrorWithNewSystem = (error: Error, errorInfo: React.ErrorInfo) => {
    if (this.errorTracker) {
      const errorContext = {
        componentStack: errorInfo.componentStack,
        errorBoundary: 'SurveyErrorBoundary',
        errorId: this.state.errorId,
        retryCount: this.state.retryCount,
        isAutoRetry: this.state.retryCount > 0,
        errorType: error.name,
        errorCategory: this.categorizeError(error),
        surveyPage: true,
        browserInfo: {
          cookieEnabled: navigator.cookieEnabled,
          language: navigator.language,
          platform: navigator.platform,
          onLine: navigator.onLine,
          hardwareConcurrency: navigator.hardwareConcurrency,
          deviceMemory: (navigator as any).deviceMemory,
        },
        pageInfo: {
          referrer: document.referrer,
          title: document.title,
          scrollPosition: {
            x: window.scrollX,
            y: window.scrollY,
          },
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
          },
        },
      };

      this.errorTracker.logError(error, errorContext);

      // Log performance metric for error occurrence
      if (this.performanceStart) {
        const errorTime = performance.now() - this.performanceStart;
        this.errorTracker.logPerformance('survey_error_time_to_failure', errorTime, {
          errorId: this.state.errorId,
          errorCategory: errorContext.errorCategory,
          retryCount: this.state.retryCount,
        });
      }
    } else {
      // Fallback to console logging if error tracker not available
      console.error("Error tracker not available, falling back to manual logging");
      this.trackErrorFallback(error, errorInfo);
    }
  };

  private trackErrorFallback = (error: Error, errorInfo: React.ErrorInfo) => {
    try {
      // Log error details for debugging (fallback method)
      const errorDetails = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        retryCount: this.state.retryCount,
        errorId: this.state.errorId,
        errorCategory: this.categorizeError(error),
      };

      console.error("Survey error details (fallback):", errorDetails);
    } catch (trackingError) {
      console.error("Failed to track error (fallback):", trackingError);
    }
  };

  private categorizeError = (error: Error): string => {
    if (error.name === 'ChunkLoadError' || error.message.includes('Loading chunk')) {
      return 'chunk_load_error';
    }
    if (error.message.includes('version') || error.message.includes('Version')) {
      return 'version_mismatch';
    }
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return 'network_error';
    }
    if (error.message.includes('Cannot read property') || error.message.includes('Cannot read properties')) {
      return 'property_access_error';
    }
    if (error.name === 'TypeError') {
      return 'type_error';
    }
    if (error.name === 'ReferenceError') {
      return 'reference_error';
    }
    return 'unknown_error';
  };

  private attemptAutoRetry = (error: Error) => {
    const { retryCount } = this.state;
    
    // Auto-retry for specific error types (version mismatches, network issues)
    const shouldAutoRetry = (
      error.message.includes("version") ||
      error.message.includes("network") ||
      error.message.includes("fetch") ||
      error.name === "ChunkLoadError"
    ) && retryCount < this.maxRetries;

    if (shouldAutoRetry) {
      console.log(`Auto-retrying error ${this.state.errorId} (attempt ${retryCount + 1}/${this.maxRetries})`);
      
      this.retryTimer = setTimeout(() => {
        this.handleRetry();
      }, 2000 + (retryCount * 1000)); // Exponential backoff
    }
  };

  private handleRetry = () => {
    const retryStartTime = performance.now();
    console.log(`Attempting retry ${this.state.retryCount + 1}/${this.maxRetries} for error ${this.state.errorId}`);
    
    // Log retry attempt
    if (this.errorTracker) {
      this.errorTracker.logPerformance('survey_retry_attempt', 0, {
        errorId: this.state.errorId,
        retryCount: this.state.retryCount + 1,
        retryType: 'automatic',
      });
    }
    
    this.setState(prevState => ({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      retryCount: prevState.retryCount + 1,
      errorId: undefined,
    }));

    // Reset performance tracking for new attempt
    this.performanceStart = retryStartTime;
  };

  private handleManualRetry = () => {
    const retryStartTime = performance.now();
    
    this.setState({
      isRefreshing: true,
    });

    // Log manual retry
    if (this.errorTracker) {
      this.errorTracker.logPerformance('survey_retry_attempt', 0, {
        errorId: this.state.errorId,
        retryCount: this.state.retryCount + 1,
        retryType: 'manual',
      });
    }

    // Clear any pending retry timers
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }

    setTimeout(() => {
      this.handleRetry();
      this.setState({ isRefreshing: false });
      this.performanceStart = retryStartTime;
    }, 500);
  };

  private handleCacheBustingRefresh = () => {
    this.setState({ isRefreshing: true });
    
    // Log cache busting attempt
    if (this.errorTracker) {
      this.errorTracker.logPerformance('survey_cache_bust_refresh', 0, {
        errorId: this.state.errorId,
        retryCount: this.state.retryCount,
        refreshType: 'cache_busting',
      });
    }
    
    try {
      // Clear various caches
      if ('caches' in window) {
        caches.keys().then(cacheNames => {
          return Promise.all(
            cacheNames.map(cacheName => {
              return caches.delete(cacheName);
            })
          );
        }).catch(err => console.warn("Failed to clear caches:", err));
      }

      // Clear localStorage survey-related data
      Object.keys(localStorage).forEach(key => {
        if (key.includes('survey') || key.includes('form')) {
          localStorage.removeItem(key);
        }
      });

      // Clear sessionStorage survey-related data
      Object.keys(sessionStorage).forEach(key => {
        if (key.includes('survey') || key.includes('form')) {
          sessionStorage.removeItem(key);
        }
      });

      // Use window.location.reload() instead of direct href assignment
      // Add cache-busting parameters to current URL
      const url = new URL(window.location.href);
      url.searchParams.set('cb', Date.now().toString());
      url.searchParams.set('retry', (this.state.retryCount + 1).toString());
      url.searchParams.set('errorId', this.state.errorId || 'unknown');
      
      // Replace current URL and reload
      window.history.replaceState(null, '', url.toString());
      window.location.reload();
    } catch (refreshError) {
      console.error("Failed to perform cache-busting refresh:", refreshError);
      // Fallback to simple reload
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    // Log navigation away from error
    if (this.errorTracker) {
      this.errorTracker.logPerformance('survey_error_navigation', 0, {
        errorId: this.state.errorId,
        destination: 'home',
        action: 'navigate_away',
      });
    }
    
    // Use window.location.reload() with home URL instead of direct href assignment
    window.history.replaceState(null, '', "/");
    window.location.reload();
  };

  private handleCopyErrorId = async () => {
    if (!this.state.errorId) return;
    
    try {
      await navigator.clipboard.writeText(this.state.errorId);
      this.setState({ copySuccess: true });
      
      // Reset copy success state after 2 seconds
      setTimeout(() => {
        this.setState({ copySuccess: false });
      }, 2000);
    } catch (err) {
      console.error('Failed to copy error ID:', err);
    }
  };

  private handleReportBug = () => {
    const errorDetails = {
      errorId: this.state.errorId || 'Unknown',
      message: this.state.error?.message || "Unknown error",
      stack: this.state.error?.stack || "No stack trace",
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      sessionId: this.errorTracker?.sessionId || 'Unknown',
      retryCount: this.state.retryCount,
    };

    const subject = `Survey Error Report - ${this.state.errorId}: ${this.state.error?.message || "Unknown Error"}`;
    const body = `Hi,

I encountered an error while using the survey page:

Error ID: ${errorDetails.errorId}
Session ID: ${errorDetails.sessionId}
Error Message: ${errorDetails.message}
Time: ${errorDetails.timestamp}
Retry Count: ${errorDetails.retryCount}
Browser: ${errorDetails.userAgent}
URL: ${errorDetails.url}

Please investigate this issue using the Error ID for correlation.

Additional Technical Details:
${errorDetails.stack}

Thank you!`;

    const mailtoUrl = `mailto:support@omni.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Log bug report action
    if (this.errorTracker) {
      this.errorTracker.logPerformance('survey_bug_report', 0, {
        errorId: this.state.errorId,
        reportMethod: 'email',
      });
    }
    
    window.open(mailtoUrl);
  };

  componentWillUnmount() {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
    }
  }

  render() {
    return (
      <ErrorTrackingContext.Consumer>
        {(errorTracker: ErrorTrackingContextType | undefined) => {
          // Store error tracker reference for use in methods
          this.errorTracker = errorTracker || undefined;
          
          if (this.state.hasError) {
            const { error, retryCount, errorId } = this.state;
            const isVersionMismatch = error?.message.includes("version") || error?.name === "ChunkLoadError";
            const hasExceededRetries = retryCount >= this.maxRetries;
            const sessionId = errorTracker?.sessionId || 'N/A';

            return (
              <div className={styles.errorContainer}>
                {/* Floating Background Elements */}
                <div className={styles.floatingElements}>
                  <div className={`${styles.floatingElement} ${styles.element1}`}>
                    <AlertTriangle />
                  </div>
                  <div className={`${styles.floatingElement} ${styles.element2}`}>
                    <Bug />
                  </div>
                  <div className={`${styles.floatingElement} ${styles.element3}`}></div>
                </div>

                {/* Glass Morphism Overlay */}
                <div className={styles.glassOverlay}></div>

                <div className={styles.errorCard}>
                  <AlertTriangle className={styles.errorIcon} />
                  
                  <h1 className={styles.errorTitle}>
                    {isVersionMismatch ? "App Update Required" : "Something went wrong"}
                  </h1>
                  
                  <p className={styles.errorMessage}>
                    {isVersionMismatch 
                      ? "The survey page has been updated. Please refresh to get the latest version."
                      : "We encountered an unexpected error while loading the survey. Don't worry, your progress should be saved."
                    }
                  </p>

                  {/* Error Correlation Information */}
                  {errorId && (
                    <div className={styles.correlationInfo}>
                      <div className={styles.correlationItem}>
                        <span className={styles.correlationLabel}>Error ID:</span>
                        <div className={styles.correlationValue}>
                          <code className={styles.errorId}>{errorId}</code>
                          <button 
                            onClick={this.handleCopyErrorId}
                            className={styles.copyButton}
                            title="Copy Error ID"
                          >
                            {this.state.copySuccess ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>
                      <div className={styles.correlationItem}>
                        <span className={styles.correlationLabel}>Session:</span>
                        <code className={styles.sessionId}>{sessionId.slice(0, 8)}</code>
                      </div>
                    </div>
                  )}

                  {retryCount > 0 && (
                    <div className={styles.retryInfo}>
                      <p className={styles.retryText}>
                        Retry attempt {retryCount} of {this.maxRetries}
                        {hasExceededRetries && " - Manual action required"}
                      </p>
                    </div>
                  )}

                  <div className={styles.errorActions}>
                    {!hasExceededRetries && (
                      <Button 
                        onClick={this.handleManualRetry}
                        disabled={this.state.isRefreshing}
                        className={styles.primaryAction}
                      >
                        {this.state.isRefreshing ? (
                          <>
                            <RefreshCw className={styles.spinner} />
                            Retrying...
                          </>
                        ) : (
                          <>
                            <RefreshCw size={16} />
                            Try Again
                          </>
                        )}
                      </Button>
                    )}
                    
                    <Button 
                      onClick={this.handleCacheBustingRefresh}
                      variant="secondary"
                      disabled={this.state.isRefreshing}
                    >
                      <RefreshCw size={16} />
                      Refresh & Clear Cache
                    </Button>
                    
                    <Button 
                      onClick={this.handleGoHome}
                      variant="ghost"
                      disabled={this.state.isRefreshing}
                    >
                      <Home size={16} />
                      Go Home
                    </Button>
                  </div>

                  <div className={styles.errorDetails}>
                    <button 
                      className={styles.reportButton}
                      onClick={this.handleReportBug}
                      type="button"
                    >
                      <Bug size={14} />
                      Report this issue
                    </button>
                    
                    <details className={styles.debugInfo}>
                      <summary>Debug Information</summary>
                      <pre className={styles.errorStack}>
                        <strong>Error ID:</strong> {errorId || 'N/A'}
                        <br />
                        <strong>Session ID:</strong> {sessionId}
                        <br />
                        <strong>Error:</strong> {error?.message}
                        {error?.stack && (
                          <>
                            <br /><br />
                            <strong>Stack Trace:</strong><br />
                            {error.stack}
                          </>
                        )}
                        {this.state.errorInfo?.componentStack && (
                          <>
                            <br /><br />
                            <strong>Component Stack:</strong><br />
                            {this.state.errorInfo.componentStack}
                          </>
                        )}
                      </pre>
                    </details>
                  </div>
                </div>
              </div>
            );
          }

          return this.props.children;
        }}
      </ErrorTrackingContext.Consumer>
    );
  }
}

export { SurveyErrorBoundary };