import { getServerUserSession } from "../../../helpers/getServerUserSession";
import { schema, OutputType } from "./connect_POST.schema";
import { getOAuthProvider } from "../../../helpers/getOAuthProvider";
import { db } from "../../../helpers/db";
import { nanoid } from "nanoid";
import superjson from "superjson";
import { GOOGLE_CALENDAR_PROVIDER } from "../../../helpers/googleCalendarConstants";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));

    const urlObj = new URL(request.url);
    const redirectUrl = `${urlObj.origin}/_api/calendar/google/callback`;
    const provider = getOAuthProvider(GOOGLE_CALENDAR_PROVIDER, redirectUrl);

    const state = nanoid();
    const { url: authorizeUrl } = provider.generateAuthorizationUrl(state);

    // Store state to prevent CSRF
    const insertResult = await db
      .insertInto("oauthStates")
      .values({
        userId: user.id,
        provider: GOOGLE_CALENDAR_PROVIDER,
        state,
        codeVerifier: "", // Required by schema but not used for client secret flow
        redirectUrl: input.redirectUrl || "/",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes expiry
      })
      .returning("id")
      .execute();

    if (insertResult.length === 0) {
      throw new Error("Failed to store OAuth state in database");
    }

    console.log(
      `OAuth state stored successfully for user ${user.id} with state ${state}`,
    );

    const response: OutputType = { authorizeUrl };

    return new Response(superjson.stringify(response), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error initiating Google Calendar connection:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
