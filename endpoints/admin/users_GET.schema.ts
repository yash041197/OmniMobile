import { z } from "zod";
import superjson from "superjson";
import { UserRoleArrayValues } from "../../helpers/schema";
import { Selectable } from "kysely";
import { Users, UserProfiles } from "../../helpers/schema";

const UserStatusSchema = z.enum(["active", "inactive", "locked"]);
export type UserStatus = z.infer<typeof UserStatusSchema>;

export const schema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  pageSize: z.coerce.number().int().positive().optional().default(20),
  role: z.enum(UserRoleArrayValues).optional(),
  status: UserStatusSchema.optional(),
  search: z.string().optional(),
});

export type InputType = z.infer<typeof schema>;

export type UserDetails = {
  id: number;
  email: string;
  displayName: string;
  role: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  avatarUrl: string | null;
  waitingListStatus: string | null;
  subscriptionPlan?: string | null;
  subscriptionStatus?: string | null;
  status: UserStatus;
  lastLogin: Date | null;
  failedAttemptsCount: number;
};

export type OutputType = {
  users: UserDetails[];
  pagination: {
    page: number;
    pageSize: number;
    totalUsers: number;
    totalPages: number;
  };
};

export const getUsers = async (
  params: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedParams = schema.parse(params);
  const searchParams = new URLSearchParams();

  Object.entries(validatedParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const result = await fetch(`/_api/admin/users?${searchParams.toString()}`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    try {
      const errorObject = superjson.parse(await result.text());
      const errorMessage = typeof errorObject === 'object' && errorObject !== null && 'error' in errorObject 
        ? String(errorObject.error) 
        : "Failed to fetch users";
      throw new Error(errorMessage);
    } catch (e) {
      // Fallback if parsing fails
      throw new Error(`Failed to fetch users: ${result.statusText}`);
    }
  }

  return superjson.parse<OutputType>(await result.text());
};