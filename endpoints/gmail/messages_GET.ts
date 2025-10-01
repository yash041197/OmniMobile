import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./messages_GET.schema";
import { ensureValidGmailToken } from "../../helpers/ensureValidGmailToken";
import { logAuditEvent } from "../../helpers/auditLogger";
import { db } from "../../helpers/db";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());
    const input = schema.parse(queryParams);

    // Check user consent for email AI processing to determine data access level
    const userConsents = await db
      .selectFrom('userConsents')
      .selectAll()
      .where('userId', '=', user.id)
      .execute();

    const consentMap = userConsents.reduce((acc, consent) => {
      acc[consent.consentType] = consent.granted;
      return acc;
    }, {} as Record<string, boolean>);

    const hasEmailAIConsent = consentMap['email_ai_processing'] === true;

    // Log Gmail data access
    await logAuditEvent({
      userId: user.id,
      eventType: 'gmail_messages_access',
      eventCategory: 'user_action',
      eventSource: 'gmail_integration',
      request,
      details: {
        query: input.query || 'none',
        limit: input.limit || 25,
        hasAIConsent: hasEmailAIConsent,
        labelIds: input.labelIds || [],
      },
    });

    const tokens = await ensureValidGmailToken(user.id);

    // Build Gmail API URL
    const gmailUrl = new URL('https://www.googleapis.com/gmail/v1/users/me/messages');
    if (input.limit) gmailUrl.searchParams.set('maxResults', input.limit.toString());
    if (input.pageToken) gmailUrl.searchParams.set('pageToken', input.pageToken);
    if (input.query) gmailUrl.searchParams.set('q', input.query);
    if (input.labelIds) {
      input.labelIds.forEach(labelId => gmailUrl.searchParams.append('labelIds', labelId));
    }

    const response = await fetch(gmailUrl.toString(), {
      headers: {
        'Authorization': `Bearer ${tokens.accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      
      // Log Gmail API error
      await logAuditEvent({
        userId: user.id,
        eventType: 'gmail_api_error',
        eventCategory: 'system',
        eventSource: 'gmail_integration',
        request,
        details: {
          error: errorData.error?.message || 'Unknown error',
          statusCode: response.status,
          endpoint: 'messages_list',
        },
      });

      throw new Error(`Gmail API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();

    // Fetch full message details for each message
    const messages = [];
    if (data.messages) {
      for (const messageRef of data.messages.slice(0, input.limit || 25)) {
        const messageResponse = await fetch(
          `https://www.googleapis.com/gmail/v1/users/me/messages/${messageRef.id}`,
          {
            headers: {
              'Authorization': `Bearer ${tokens.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (messageResponse.ok) {
          const messageData = await messageResponse.json();
          
          // If user hasn't consented to AI processing, we still provide the message data
          // but we log the access differently and may limit certain features in the future
          let processedMessage = {
            id: messageData.id,
            threadId: messageData.threadId,
            labelIds: messageData.labelIds || [],
            snippet: messageData.snippet || '',
            historyId: messageData.historyId || '',
            internalDate: messageData.internalDate || '',
            payload: {
              partId: messageData.payload?.partId || '',
              mimeType: messageData.payload?.mimeType || '',
              filename: messageData.payload?.filename || '',
              headers: messageData.payload?.headers || [],
              body: {
                size: messageData.payload?.body?.size || 0,
                data: messageData.payload?.body?.data,
              },
              parts: messageData.payload?.parts,
            },
            sizeEstimate: messageData.sizeEstimate || 0,
            raw: messageData.raw,
          };

          // If user hasn't consented to AI processing, we could potentially
          // redact or limit certain sensitive data fields in the future
          if (!hasEmailAIConsent) {
            // For now, we still provide full access but log the consent status
            // In the future, we might limit body content or other sensitive fields
          }

          messages.push(processedMessage);
        }
      }
    }

    // Log successful message retrieval
    await logAuditEvent({
      userId: user.id,
      eventType: 'gmail_messages_retrieved',
      eventCategory: 'user_action',
      eventSource: 'gmail_integration',
      request,
      details: {
        messageCount: messages.length,
        totalEstimate: data.resultSizeEstimate || 0,
        hasAIConsent: hasEmailAIConsent,
        consentStatus: hasEmailAIConsent ? 'granted' : 'not_granted',
      },
    });

    const result: OutputType = {
      messages,
      nextPageToken: data.nextPageToken,
      resultSizeEstimate: data.resultSizeEstimate || 0,
    };

    return new Response(superjson.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching Gmail messages:", error);
    
    // Log error
    try {
      const { user } = await getServerUserSession(request);
      await logAuditEvent({
        userId: user.id,
        eventType: 'gmail_messages_error',
        eventCategory: 'system',
        eventSource: 'gmail_integration',
        request,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    } catch (logError) {
      console.error("Failed to log messages error:", logError);
    }

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}