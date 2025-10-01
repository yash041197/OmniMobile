import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  limit: z.coerce.number().int().positive().default(25),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type InputType = z.infer<typeof schema>;

export type AuditLog = {
  id: number;
  timestamp: Date;
  userId: number;
  email: string;
  displayName: string;
  action: string; // e.g., 'LOGIN_SUCCESS', 'LOGIN_FAILURE', 'ROLE_CHANGE'
  description: string;
  ipAddress: string | null;
  userAgent: string | null;
};

export type OutputType = {
  logs: AuditLog[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    totalPages: number;
    currentPage: number;
  };
};

export const getAuditLogs = async (
  params: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams({
    limit: validatedParams.limit.toString(),
    offset: validatedParams.offset.toString(),
  });

  const result = await fetch(
    `/_api/admin/security/audit_logs?${searchParams.toString()}`,
    {
      method: "GET",
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
    }
  );

  if (!result.ok) {
    try {
      const errorObject = superjson.parse<{ error?: string }>(await result.text());
      throw new Error(errorObject.error || "Failed to fetch audit logs");
    } catch (e) {
      throw new Error(`Failed to fetch audit logs: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};