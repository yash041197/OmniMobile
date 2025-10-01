import {
  z
} from "zod";
import superjson from 'superjson';

export const schema = z.object({});

export type InputType = z.infer < typeof schema > ;

export type ErrorSummary = {
  type: string;
  count: number;
  lastSeen: Date;
};

export type PerformanceSummary = {
  avgDuration: number | null;
  p95Duration: number | null;
  slowCount: number;
  totalCount: number;
};

export type OutputType = {
  systemHealth: {
    db: {
      healthy: boolean;
      latencyMs: number;
    };
    status: 'ok' | 'degraded';
  };
  errorSummary: {
    totalErrors24h: number;
    errorsByType: ErrorSummary[];
  };
  performanceSummary: {
    clientPerformance: PerformanceSummary;
    serverPerformance: PerformanceSummary;
  };
};

export const getErrors = async (init ? : RequestInit): Promise < OutputType > => {
  const result = await fetch(`/_api/monitoring/errors`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as any;
    throw new Error(errorObject?.error || 'Unknown error occurred');
  }
  return superjson.parse < OutputType > (await result.text());
};