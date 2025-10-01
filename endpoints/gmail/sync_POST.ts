import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./sync_POST.schema";
import { ensureValidGmailToken } from "../../helpers/ensureValidGmailToken";
import { db } from "../../helpers/db";
import superjson from "superjson";
import OpenAI from 'openai';
import { aiModelRouter } from "../../helpers/aiModelRouter";
import { sanitizeForAI, rehydrateData } from "../../helpers/aiDataPrivacy";
import { logAuditEvent } from "../../helpers/auditLogger";

if (!process.env.OPENAI_API_KEY) {
  throw new Error("OPENAI_API_KEY environment variable is not set");
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));

    // Log Gmail data access
    await logAuditEvent({
      userId: user.id,
      eventType: 'gmail_sync_initiated',
      eventCategory: 'user_action',
      eventSource: 'gmail_integration',
      request,
      details: {
        maxResults: input.maxResults || 100,
      },
    });

    // Check consent for email AI processing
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

    const tokens = await ensureValidGmailToken(user.id);

    console.log(`Starting Gmail sync for user ${user.id}`);

    // Fetch messages from Gmail API
    const gmailUrl = new URL('https://www.googleapis.com/gmail/v1/users/me/messages');
    gmailUrl.searchParams.set('maxResults', (input.maxResults || 100).toString());
    gmailUrl.searchParams.set('q', 'is:unread OR newer_than:7d'); // Recent or unread messages

    const response = await fetch(gmailUrl.toString(), {
      headers: {
        'Authorization': `Bearer ${tokens.accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      await logAuditEvent({
        userId: user.id,
        eventType: 'gmail_api_error',
        eventCategory: 'system',
        eventSource: 'gmail_integration',
        request,
        details: {
          error: errorData.error?.message || 'Unknown error',
          statusCode: response.status,
        },
      });
      throw new Error(`Gmail API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const messageRefs = data.messages || [];

    if (messageRefs.length === 0) {
      console.log(`No new messages to sync for user ${user.id}`);
      const result: OutputType = { success: true, syncedCount: 0, newHistoryId: tokens.historyId || '' };
      return new Response(superjson.stringify(result), {
        headers: { "Content-Type": "application/json" },
      });
    }

    console.log(`Found ${messageRefs.length} messages to process for user ${user.id}`);

    const messages = [];
    // Fetch full message details
    for (const messageRef of messageRefs) {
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
        messages.push(messageData);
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
        hasAIConsent: hasEmailAIConsent,
      },
    });

    const emailRecords = messages.map(msg => {
      const headers = msg.payload?.headers || [];
      const findHeader = (name: string) => headers.find((h: any) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';
      
      let bodyText = '';
      if (msg.payload?.parts) {
        const textPart = msg.payload.parts.find((p: any) => p.mimeType === 'text/plain');
        if (textPart?.body?.data) {
          bodyText = Buffer.from(textPart.body.data, 'base64url').toString('utf-8');
        }
      } else if (msg.payload?.body?.data) {
        bodyText = Buffer.from(msg.payload.body.data, 'base64url').toString('utf-8');
      }

      return {
        id: msg.id!,
        userId: user.id,
        threadId: msg.threadId,
        senderEmail: findHeader('From'),
        subject: findHeader('Subject'),
        bodyText: bodyText.substring(0, 10000), // Truncate to avoid large storage
        receivedAt: new Date(Number(msg.internalDate)),
        isRead: !msg.labelIds?.includes('UNREAD'),
        labels: msg.labelIds,
      };
    });

    // AI Analysis - only if user has consented
    if (hasEmailAIConsent) {
      await logAuditEvent({
        userId: user.id,
        eventType: 'email_ai_processing_started',
        eventCategory: 'ai_interaction',
        eventSource: 'gmail_integration',
        request,
        details: {
          emailCount: emailRecords.length,
          consentGranted: true,
        },
      });

      for (const record of emailRecords) {
        if (record.bodyText) {
          try {
            // Sanitize email content before sending to OpenAI
            const emailContent = {
              subject: record.subject,
              bodyText: record.bodyText,
              senderEmail: record.senderEmail,
            };

            const { sanitizedData, anonymizationMap } = sanitizeForAI(
              emailContent,
              'standard',
              { userName: user.displayName }
            );

            const modelSelection = aiModelRouter({ 
              messages: [{ 
                role: 'user', 
                content: `Summarize and categorize this email: ${sanitizedData.subject}\n\n${sanitizedData.bodyText}` 
              }] 
            });
            
            const completion = await openai.chat.completions.create({
              model: modelSelection.model,
              messages: [
                { role: 'system', content: 'You are an email analysis assistant. Summarize the email and provide a single category (e.g., "Work", "Personal", "Finance", "Promotions"). Respond in JSON format: {"summary": "...", "category": "..."}' },
                { role: 'user', content: `Summarize and categorize this email:\n\nSubject: ${sanitizedData.subject}\n\nBody: ${sanitizedData.bodyText}` }
              ],
              response_format: { type: "json_object" },
            });

            const aiResult = JSON.parse(completion.choices[0].message.content || '{}');
            
            // Rehydrate the AI response to restore any anonymized data
            const rehydratedResult = rehydrateData(aiResult, anonymizationMap);
            
            (record as any).aiSummary = rehydratedResult.summary;
            (record as any).aiCategory = rehydratedResult.category;

            // Log successful AI processing
            await logAuditEvent({
              userId: user.id,
              eventType: 'email_ai_analysis_completed',
              eventCategory: 'ai_interaction',
              eventSource: 'openai_api',
              request,
              details: {
                messageId: record.id,
                category: rehydratedResult.category,
                dataAnonymized: anonymizationMap.size > 0,
              },
            });
          } catch (aiError) {
            console.error(`AI analysis failed for message ${record.id}:`, aiError);
            
            // Log AI processing error
            await logAuditEvent({
              userId: user.id,
              eventType: 'email_ai_analysis_failed',
              eventCategory: 'system',
              eventSource: 'openai_api',
              request,
              details: {
                messageId: record.id,
                error: aiError instanceof Error ? aiError.message : 'Unknown AI error',
              },
            });
          }
        }
      }
    } else {
      // Log that AI processing was skipped due to lack of consent
      await logAuditEvent({
        userId: user.id,
        eventType: 'email_ai_processing_skipped',
        eventCategory: 'ai_interaction',
        eventSource: 'gmail_integration',
        request,
        details: {
          emailCount: emailRecords.length,
          reason: 'no_consent',
          consentGranted: false,
        },
      });
      
      console.log(`AI analysis skipped for user ${user.id} - no consent for email AI processing`);
    }

    await db
      .insertInto("emailMessages")
      .values(emailRecords)
      .onConflict((oc) => oc.column("id").doUpdateSet({
        // Update fields that can change
        isRead: (eb) => eb.ref('excluded.isRead'),
        labels: (eb) => eb.ref('excluded.labels'),
      }))
      .execute();

    // Update history ID if available
    const newHistoryId = data.historyId || tokens.historyId || '';
    if (newHistoryId && newHistoryId !== tokens.historyId) {
      await db
        .updateTable('gmailConnections')
        .set({ historyId: BigInt(newHistoryId) })
        .where('id', '=', tokens.connectionId)
        .execute();
    }

    // Log successful sync completion
    await logAuditEvent({
      userId: user.id,
      eventType: 'gmail_sync_completed',
      eventCategory: 'user_action',
      eventSource: 'gmail_integration',
      request,
      details: {
        syncedCount: emailRecords.length,
        aiProcessingEnabled: hasEmailAIConsent,
        newHistoryId,
      },
    });

    console.log(`Successfully synced ${emailRecords.length} messages for user ${user.id}`);

    const result: OutputType = { success: true, syncedCount: emailRecords.length, newHistoryId };
    return new Response(superjson.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error during Gmail sync:", error);
    
    // Log sync error
    try {
      const { user } = await getServerUserSession(request);
      await logAuditEvent({
        userId: user.id,
        eventType: 'gmail_sync_error',
        eventCategory: 'system',
        eventSource: 'gmail_integration',
        request,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });
    } catch (logError) {
      console.error("Failed to log sync error:", logError);
    }

    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}