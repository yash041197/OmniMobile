import { checkDatabaseHealth } from './db';
import { HealthCheckResult, ServiceStatus } from '../endpoints/health_GET.schema';
import { GOOGLE_CLIENT_ID } from './_publicConfigs';
import OpenAI from 'openai';

const TIMEOUT_MS = 5000; // 5 seconds timeout for external API checks

/**
 * Measures the execution time of a promise.
 * @param promise The promise to measure.
 * @returns An object with the result and latency in milliseconds.
 */
async function measureLatency<T>(promise: Promise<T>): Promise<{ result: T; latencyMs: number }> {
  const startTime = Date.now();
  const result = await promise;
  const latencyMs = Date.now() - startTime;
  return { result, latencyMs };
}

/**
 * A utility to handle timeouts for promises.
 * @param promise The promise to wrap with a timeout.
 * @param ms The timeout duration in milliseconds.
 * @param timeoutMessage The error message to throw on timeout.
 * @returns The result of the promise.
 */
function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error(timeoutMessage));
    }, ms);

    promise.then(
      (res) => {
        clearTimeout(timeoutId);
        resolve(res);
      },
      (err) => {
        clearTimeout(timeoutId);
        reject(err);
      }
    );
  });
}

/**
 * Checks the health of the database connection.
 */
async function checkDatabase(): Promise<HealthCheckResult> {
  try {
    const { healthy, latencyMs, error } = await checkDatabaseHealth();
    if (healthy) {
      return { status: 'ok', latencyMs };
    }
    return { status: 'error', message: error || 'Database health check failed' };
  } catch (error) {
    console.error('Database health check threw an exception:', error);
    return { status: 'error', message: error instanceof Error ? error.message : 'Unknown database error' };
  }
}

/**
 * Checks the health of the OpenAI API.
 */
async function checkOpenAI(): Promise<HealthCheckResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { status: 'error', message: 'OPENAI_API_KEY is not configured.' };
  }

  try {
    const openai = new OpenAI({ apiKey });
    const promise = openai.models.list();
    const timedPromise = withTimeout(promise, TIMEOUT_MS, 'OpenAI API call timed out');
    const { latencyMs } = await measureLatency(timedPromise);
    return { status: 'ok', latencyMs };
  } catch (error) {
    console.error('OpenAI health check failed:', error);
    return { status: 'error', message: error instanceof Error ? error.message : 'Unknown OpenAI API error' };
  }
}

/**
 * Checks the health of the Google Calendar API.
 * This is a placeholder as we don't have a simple ping endpoint.
 * We check for the presence of credentials as a basic health signal.
 */
async function checkGoogleCalendar(): Promise<HealthCheckResult> {
  const clientId = GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return { status: 'error', message: 'Google Calendar API credentials are not configured.' };
  }
  // In a real scenario, you might use a service account to ping an API endpoint.
  // For now, we assume if credentials exist, the configuration is "ok".
  return { status: 'ok', message: 'Credentials configured. No active check performed.' };
}

/**
 * Checks the health of the Gmail API.
 * Similar to Google Calendar, we check for credentials.
 */
async function checkGmail(): Promise<HealthCheckResult> {
  const clientId = GOOGLE_CLIENT_ID; // Using same Google client ID for Gmail
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return { status: 'error', message: 'Gmail API credentials are not configured.' };
  }
  return { status: 'ok', message: 'Credentials configured. No active check performed.' };
}

/**
 * Checks the system's memory usage.
 * In serverless environments, memory usage is not available, so we return a basic status.
 */
async function checkMemory(): Promise<HealthCheckResult> {
  try {
    // In serverless environments, process.memoryUsage() is not available
    // We'll return a basic status indicating the service is running
    return {
      status: 'ok',
      message: 'Memory check not available in serverless environment',
      details: {
        environment: 'serverless',
        memoryTracking: 'not available',
      },
    };
  } catch (error) {
    console.error('Failed to check memory status:', error);
    return { status: 'error', message: 'Could not check memory status.' };
  }
}

/**
 * Aggregates all health checks into a single system health status.
 */
export async function checkSystemHealth() {
  const [database, openai, googleCalendar, gmail, memory] = await Promise.all([
    checkDatabase(),
    checkOpenAI(),
    checkGoogleCalendar(),
    checkGmail(),
    checkMemory(),
  ]);

  const checks = { database, openai, googleCalendar, gmail, memory };
  const statuses = Object.values(checks).map(check => check.status);

  let overallStatus: ServiceStatus = 'ok';
  if (statuses.some(s => s === 'error')) {
    overallStatus = 'error';
  } else if (statuses.some(s => s === 'degraded')) {
    overallStatus = 'degraded';
  }

  return {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    checks,
  };
}