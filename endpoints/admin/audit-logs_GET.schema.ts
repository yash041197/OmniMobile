import { z } from "zod";
import superjson from 'superjson';
import { Selectable } from 'kysely';
import { AuditLogs, AuditEventCategoryArrayValues, Users } from '../../helpers/schema';

export const schema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().optional().default(20),
  searchQuery: z.string().optional(),
  userId: z.coerce.number().int().positive().optional(),
  eventCategory: z.enum(AuditEventCategoryArrayValues).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export type InputType = z.infer<typeof schema>;

type EnrichedAuditLog = Selectable<AuditLogs> & {
  user?: Pick<Selectable<Users>, 'displayName' | 'email'>;
};

export type OutputType = {
  logs: EnrichedAuditLog[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
};

export const getAdminAuditLogs = async (params: InputType, init?: RequestInit): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams();

  Object.entries(validatedParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const result = await fetch(`/_api/admin/audit-logs?${searchParams.toString()}`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const errorObject = superjson.parse(await result.text()) as { error?: string };
    throw new Error(errorObject.error || 'Failed to fetch audit logs');
  }

  return superjson.parse<OutputType>(await result.text());
};