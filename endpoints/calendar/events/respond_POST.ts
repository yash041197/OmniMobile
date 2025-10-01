import { db } from '../../../helpers/db';
import { authorize, NotAuthorizedError } from '../../../helpers/authorize';
import { NotAuthenticatedError } from '../../../helpers/getSetServerSession';
import { schema, OutputType } from "./respond_POST.schema";
import superjson from "superjson";
import { ZodError } from "zod";
import { Selectable } from "kysely";
import { CalendarEvents } from '../../../helpers/schema';

export async function handle(request: Request): Promise<Response> {
  try {
    const json = superjson.parse(await request.text());
    const { eventId, response } = schema.parse(json);

    const { user } = await authorize(request);

    const updatedEvent = await db.transaction().execute(async (trx) => {
      // First, verify the user owns the event they are trying to update.
      const event = await trx.
      selectFrom("calendarEvents").
      selectAll().
      where("id", "=", eventId).
      where("userId", "=", user.id).
      executeTakeFirst();

      if (!event) {
        throw new NotAuthorizedError("Event not found or you do not have permission to modify it.");
      }

      // Now, update the event status.
      const result = await trx.
      updateTable("calendarEvents").
      set({ status: response }).
      where("id", "=", eventId).
      where("userId", "=", user.id).
      returningAll().
      executeTakeFirstOrThrow();

      return result;
    });

    return new Response(superjson.stringify({ event: updatedEvent } satisfies OutputType));
  } catch (error) {
    console.error("Error responding to calendar event:", error);

    if (error instanceof ZodError) {
      return new Response(superjson.stringify({ error: "Invalid input.", details: error.errors }), { status: 400 });
    }
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 401 });
    }
    if (error instanceof NotAuthorizedError) {
      return new Response(superjson.stringify({ error: error.message }), { status: 403 });
    }

    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
    return new Response(superjson.stringify({ error: errorMessage }), { status: 500 });
  }
}