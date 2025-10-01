import {
  schema,
  OutputType
} from "./logClientEvent_POST.schema";
import superjson from 'superjson';
import {
  logAuditEvent
} from '../../helpers/auditLogger';
import {
  getServerUserSession
} from '../../helpers/getServerUserSession';
import {
  NotAuthenticatedError
} from '../../helpers/getSetServerSession';

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const {
      eventType,
      details
    } = schema.parse(json);

    // Try to get authenticated user, but allow anonymous logging
    let userId: number | null = null;
    try {
      const { user } = await getServerUserSession(request);
      userId = user.id;
    } catch (error) {
      if (error instanceof NotAuthenticatedError) {
        // Allow anonymous logging - use userId from details if provided
        userId = details.userId ? Number(details.userId) : null;
      } else {
        // For other authentication errors, still allow anonymous logging
        console.warn('Authentication error during client event logging:', error);
        userId = details.userId ? Number(details.userId) : null;
      }
    }

    await logAuditEvent({
      userId: userId,
      eventType: eventType === 'client_error' ? (details.name || 'generic_client_error') : (details.metricName || 'generic_client_perf'),
      eventCategory: eventType === 'client_error' ? 'system' : 'ai_interaction', // Using ai_interaction for perf for now
      eventSource: 'client',
      details,
      request,
    });

    return new Response(superjson.stringify({
      success: true
    } as OutputType), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    console.error("Failed to log client event:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(superjson.stringify({
      success: false,
      error: errorMessage
    } as OutputType), {
      status: 400,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
}