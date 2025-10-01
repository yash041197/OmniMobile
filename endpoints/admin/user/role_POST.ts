import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { schema, OutputType } from "./role_POST.schema";
import superjson from 'superjson';
import { z } from "zod";

export async function handle(request: Request): Promise<Response> {
  try {
    const { user: adminUser } = await authorize(request, { allowedRoles: ['admin'] });

    const json = superjson.parse(await request.text());
    const { userId, newRole } = schema.parse(json);

    if (userId === adminUser.id) {
      return new Response(superjson.stringify({ error: "Admins cannot change their own role." }), { status: 400 });
    }

    const [updatedUser] = await db
      .updateTable('users')
      .set({ role: newRole, updatedAt: new Date() })
      .where('id', '=', userId)
      .returningAll()
      .execute();

    if (!updatedUser) {
      return new Response(superjson.stringify({ error: "User not found." }), { status: 404 });
    }

    console.log({
      message: "Admin action: User role updated.",
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      targetUserId: userId,
      newRole: newRole,
      timestamp: new Date().toISOString(),
    });

    const responsePayload: OutputType = { user: updatedUser };
    return new Response(superjson.stringify(responsePayload), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return new Response(superjson.stringify({ error: "Invalid input.", details: error.errors }), { status: 400 });
    }
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }
    
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
    console.error("Error in role_POST endpoint:", error);
    return new Response(superjson.stringify({ error: "An internal server error occurred.", details: errorMessage }), { status: 500 });
  }
}