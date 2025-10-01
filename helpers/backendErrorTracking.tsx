import { nanoid } from 'nanoid';
import { logAuditEvent } from './auditLogger';

type ErrorContext = Record<string, any>;

interface BackendErrorTracker {
  logError: (error: Error, context?: ErrorContext, request?: Request) => Promise<void>;
  logPerformance: (metricName: string, duration: number, context?: Record<string, any>, request?: Request) => Promise<void>;
  generateSessionId: () => string;
}

const generateSessionId = (): string => {
  return nanoid();
};

const logError = async (error: Error, context: ErrorContext = {}, request?: Request): Promise<void> => {
  console.error("Backend error logged:", error, context);
  
  try {
    await logAuditEvent({
      userId: context.userId || null,
      eventType: error.name || 'backend_error',
      eventCategory: 'system',
      eventSource: 'backend',
      details: {
        message: error.message,
        name: error.name,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        ...context,
      },
      request,
    });
  } catch (e) {
    console.error("Failed to log backend error to audit system:", e);
  }
};

const logPerformance = async (
  metricName: string, 
  duration: number, 
  context: Record<string, any> = {}, 
  request?: Request
): Promise<void> => {
  console.log(`Backend performance metric logged: ${metricName}`, { duration, context });
  
  try {
    await logAuditEvent({
      userId: context.userId || null,
      eventType: metricName,
      eventCategory: 'ai_interaction',
      eventSource: 'backend',
      details: {
        metricName,
        duration,
        timestamp: new Date().toISOString(),
        ...context,
      },
      request,
    });
  } catch (e) {
    console.error("Failed to log backend performance metric to audit system:", e);
  }
};

export const backendErrorTracker: BackendErrorTracker = {
  logError,
  logPerformance,
  generateSessionId,
};

export type { BackendErrorTracker, ErrorContext };