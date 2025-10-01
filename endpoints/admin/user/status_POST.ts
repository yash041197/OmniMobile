import { db } from "../../../helpers/db";
import { authorize, NotAuthorizedError } from "../../../helpers/authorize";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { schema, OutputType } from "./status_POST.schema";
import superjson from 'superjson';
import { z } from "zod";
import { Selectable } from "kysely";
import { Users } from "../../../helpers/schema";

async function unlockAccount(email: string): Promise<{ clearedAttempts: number }> {
  const { numDeletedRows } = await db.deleteFrom('loginAttempts')
    .where('email', '=', email)
    .where('success', '=', false)
    .executeTakeFirst();
  return { clearedAttempts: Number(numDeletedRows) };
}

async function deactivateAccount(userId: number): Promise<void> {
    // Deactivating means clearing all active sessions, forcing a logout.
    await db.deleteFrom('sessions')
      .where('userId', '=', userId)
      .execute();
}

export async function handle(request: Request): Promise<Response> {
  try {
    const { user: adminUser } = await authorize(request, { allowedRoles: ['admin'] });

    const json = superjson.parse(await request.text());
    const { userId, status } = schema.parse(json);

    if (userId === adminUser.id) {
      return new Response(superjson.stringify({ error: "Admins cannot change their own status." }), { status: 400 });
    }

    const targetUser = await db.selectFrom('users')
      .select(['id', 'email'])
      .where('id', '=', userId)
      .executeTakeFirst();

    if (!targetUser) {
      return new Response(superjson.stringify({ error: "User not found." }), { status: 404 });
    }

    let message = "";
    let clearedAttempts: number | undefined;

    switch (status) {
      case 'locked':
        // This status is a result of failed logins, not a state to be set.
        // We interpret this request as "unlocking" a locked account.
        // The UI should probably send 'active' to unlock.
        return new Response(superjson.stringify({ error: "Cannot manually set status to 'locked'. To unlock an account, set status to 'active'." }), { status: 400 });

      case 'active':
        // Unlocks the account by clearing failed login attempts.
        ({ clearedAttempts } = await unlockAccount(targetUser.email));
        message = `User account unlocked and is now active. Cleared ${clearedAttempts} failed login attempts.`;
        break;

      case 'inactive':
        // Deactivates the account by clearing all sessions.
        await deactivateAccount(targetUser.id);
        message = "User account has been made inactive. All active sessions have been terminated.";
        break;
    }

    console.log({
      message: "Admin action: User status updated.",
      adminId: adminUser.id,
      adminEmail: adminUser.email,
      targetUserId: userId,
      newStatus: status,
      details: { clearedAttempts },
      timestamp: new Date().toISOString(),
    });

    const responsePayload: OutputType = { message };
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
    console.error("Error in status_POST endpoint:", error);
    return new Response(superjson.stringify({ error: "An internal server error occurred.", details: errorMessage }), { status: 500 });
  }
}