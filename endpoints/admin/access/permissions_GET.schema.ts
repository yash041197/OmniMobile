import { z } from "zod";
import superjson from "superjson";
import { UserRoleArrayValues } from "../../../helpers/schema";

// No input schema needed for this GET request
export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

const UserRoleEnum = z.enum(UserRoleArrayValues);
type UserRole = z.infer<typeof UserRoleEnum>;

type PermissionLevel = "full_access" | "read_only" | "no_access";

export type OutputType = {
  roles: {
    name: UserRole;
    description: string;
    hierarchyLevel: number;
  }[];
  featureAccessMatrix: {
    feature: string;
    description: string;
    permissions: Record<UserRole, PermissionLevel>;
  }[];
  apiEndpointAccess: {
    endpoint: string;
    description: string;
    roles: UserRole[];
  }[];
};

export const getAccessPermissions = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/admin/access/permissions`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    try {
      const errorObject = superjson.parse<{ error?: string }>(await result.text());
      throw new Error(
        errorObject.error || "Failed to fetch access permissions"
      );
    } catch (e) {
      throw new Error(
        `Failed to fetch access permissions: ${result.statusText}`
      );
    }
  }

  return superjson.parse<OutputType>(await result.text());
};