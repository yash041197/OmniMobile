import { schema, OutputType } from "./waitlist_POST.schema";
import superjson from 'superjson';
import { db } from '../helpers/db';
import { sql } from 'kysely';

export async function handle(request: Request): Promise<Response> {
  try {
    const json = superjson.parse(await request.text());
    const { displayName, email } = schema.parse(json);

    // Check for duplicate email
    const existingEntry = await db
      .selectFrom('waitingList')
      .select('id')
      .where('email', '=', email)
      .executeTakeFirst();

    if (existingEntry) {
      return new Response(superjson.stringify({ error: "This email is already on the waitlist." }), { status: 409 });
    }

    // Get the next position in the queue
    const result = await db
      .selectFrom('waitingList')
      .select(db.fn.count<string>('id').as('count'))
      .executeTakeFirst();
      
    const currentCount = result ? parseInt(result.count, 10) : 0;
    const newPosition = currentCount + 1;

    // Insert new entry
    await db
      .insertInto('waitingList')
      .values({
        displayName,
        email,
        positionInQueue: newPosition,
        status: 'pending',
        requestedAt: new Date(),
      })
      .execute();

    const responsePayload: OutputType = { success: true, position: newPosition };
    return new Response(superjson.stringify(responsePayload), { status: 201 });

  } catch (error) {
    console.error("Error in waitlist POST handler:", error);
    if (error instanceof Error) {
      // Zod validation errors will be caught here
      return new Response(superjson.stringify({ error: error.message }), { status: 400 });
    }
    return new Response(superjson.stringify({ error: "An unexpected error occurred." }), { status: 500 });
  }
}