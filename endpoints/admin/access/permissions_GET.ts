import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { OutputType } from "./permissions_GET.schema";
import superjson from "superjson";

// This data is based on application logic rather than a database table.
// It should be updated if new roles or permissions are added.
const accessControlData: OutputType = {
  roles: [
    {
      name: "admin",
      description:
        "Full access to all system features, including user management and system settings.",
      hierarchyLevel: 1,
    },
    {
      name: "user",
      description:
        "Standard access to personal productivity features like goals, shopping lists, and calendar.",
      hierarchyLevel: 2,
    },
  ],
  featureAccessMatrix: [
    {
      feature: "Admin Dashboard",
      description: "Access to all administrative monitoring and management pages.",
      permissions: { admin: "full_access", user: "no_access" },
    },
    {
      feature: "User Management",
      description: "Ability to view, edit, or delete user accounts.",
      permissions: { admin: "full_access", user: "no_access" },
    },
    {
      feature: "System Health Monitoring",
      description: "Access to the system health check endpoint.",
      permissions: { admin: "read_only", user: "no_access" },
    },
    {
      feature: "Goal Management",
      description: "Create, read, update, and delete personal goals.",
      permissions: { admin: "full_access", user: "full_access" },
    },
    {
      feature: "Shopping List",
      description: "Create, read, update, and delete personal shopping lists.",
      permissions: { admin: "full_access", user: "full_access" },
    },
  ],
  apiEndpointAccess: [
    {
      endpoint: "/_api/admin/*",
      description: "All administrative endpoints.",
      roles: ["admin"],
    },
    {
      endpoint: "/_api/goals/*",
      description: "Endpoints for managing user goals.",
      roles: ["admin", "user"],
    },
    {
      endpoint: "/_api/shopping/*",
      description: "Endpoints for managing user shopping lists.",
      roles: ["admin", "user"],
    },
    {
      endpoint: "/_api/auth/session",
      description: "Endpoint to get current user session.",
      roles: ["admin", "user"],
    },
  ],
};

export async function handle(request: Request) {
  try {
    await authorize(request, { allowedRoles: ["admin"] });

    return new Response(superjson.stringify(accessControlData), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), {
        status: 401,
      });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), {
        status: 403,
      });
    }
    console.error("Error fetching access permissions:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "An internal server error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 500,
    });
  }
}