import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./disconnect_POST.schema";
import superjson from "superjson";
import { ensureValidGmailToken } from "../../helpers/ensureValidGmailToken";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));

    const connection = await db
      .selectFrom("gmailConnections")
      .select("id")
      .where("id", "=", input.connectionId)
      .where("userId", "=", user.id)
      .executeTakeFirst();

    if (!connection) {
      return new Response(
        superjson.stringify({ error: "Connection not found or permission denied." }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Try to revoke the token with Google before deleting our records
    try {
      const tokens = await ensureValidGmailToken(user.id);
      
      // Revoke the access token
      const revokeResponse = await fetch(`https://oauth2.googleapis.com/revoke?token=${tokens.accessToken}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      if (revokeResponse.ok) {
        console.log(`Successfully revoked Google token for connection ${input.connectionId}`);
      } else {
        console.warn(`Failed to revoke Google token for connection ${input.connectionId}, but continuing with disconnect.`);
      }
    } catch (error) {
      console.error(`Failed to revoke Google token for connection ${input.connectionId}, continuing with disconnect.`, error);
      // Don't block disconnection if revocation fails
    }

    await db.transaction().execute(async (trx) => {
      // Delete associated email messages
      await trx
        .deleteFrom('emailMessages')
        .where('userId', '=', user.id)
        .execute();

      // Delete the connection itself
      await trx
        .deleteFrom("gmailConnections")
        .where("id", "=", input.connectionId)
        .where("userId", "=", user.id)
        .execute();
    });

    const response: OutputType = { success: true };
    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error disconnecting Gmail:", error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}