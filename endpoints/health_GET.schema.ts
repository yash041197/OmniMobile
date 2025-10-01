import { z } from 'zod';
import superjson from 'superjson';

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type ServiceStatus = 'ok' | 'degraded' | 'error';

export type HealthCheckResult = {
  status: ServiceStatus;
  latencyMs?: number;
  message?: string;
  details?: Record<string, any>;
};

export type OutputType = {
  status: ServiceStatus;
  timestamp: string;
  checks: {
    database: HealthCheckResult;
    openai: HealthCheckResult;
    googleCalendar: HealthCheckResult;
    gmail: HealthCheckResult;
    memory: HealthCheckResult;
  };
};

export const getHealth = async (init?: RequestInit): Promise<OutputType> => {
  const result = await fetch(`/_api/health`, {
    method: 'GET',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text());
    const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
      ? String(errorObject.error) 
      : `Health check failed with status ${result.status}`;
    throw new Error(errorMessage);
  }
  return superjson.parse<OutputType>(await result.text());
};