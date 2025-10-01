import { db } from '../../helpers/db';
import { getServerUserSession } from '../../helpers/getServerUserSession';
import { schema, OutputType } from './update_feedback_status_POST.schema';
import superjson from 'superjson';

export async function handle(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    if (!user || user.role !== 'admin') {
      return new Response(superjson.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const json = superjson.parse(await request.text());
    const { ticketId, status } = schema.parse(json);

    const updateResult = await db
      .updateTable('feedbackSubmissions')
      .set({ status, updatedAt: new Date() })
      .where('ticketId', '=', ticketId)
      .executeTakeFirst();

    if (updateResult.numUpdatedRows === 0n) {
      return new Response(superjson.stringify({ error: `Feedback ticket with ID ${ticketId} not found.` }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    console.log(`Feedback ticket ${ticketId} status updated to ${status} by admin ${user.email}`);

    const response: OutputType = {
      success: true,
      message: `Ticket ${ticketId} status updated to ${status}.`,
    };

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating feedback status:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}