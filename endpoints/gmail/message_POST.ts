import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, OutputType } from "./message_POST.schema";
import { ensureValidGmailToken } from "../../helpers/ensureValidGmailToken";
import superjson from "superjson";

function createRawEmail(input: { to: string; subject: string; body: string; threadId?: string; inReplyTo?: string; references?: string }): string {
  const boundary = `boundary_${Date.now()}`;
  let rawEmail = '';
  
  rawEmail += `To: ${input.to}\r\n`;
  rawEmail += `Subject: ${input.subject}\r\n`;
  rawEmail += `Content-Type: text/plain; charset=UTF-8\r\n`;
  
  if (input.threadId) {
    rawEmail += `Thread-Id: ${input.threadId}\r\n`;
  }
  if (input.inReplyTo) {
    rawEmail += `In-Reply-To: ${input.inReplyTo}\r\n`;
  }
  if (input.references) {
    rawEmail += `References: ${input.references}\r\n`;
  }
  
  rawEmail += `\r\n${input.body}`;
  
  return Buffer.from(rawEmail).toString('base64url');
}

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));

    const tokens = await ensureValidGmailToken(user.id);

    const rawEmail = createRawEmail(input);

    const gmailUrl = 'https://www.googleapis.com/gmail/v1/users/me/messages/send';
    const requestBody = {
      raw: rawEmail,
      threadId: input.threadId,
    };

    const response = await fetch(gmailUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${tokens.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gmail API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const result = await response.json();

    const output: OutputType = {
      id: result.id,
      threadId: result.threadId,
      labelIds: result.labelIds,
    };

    return new Response(superjson.stringify(output), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error sending Gmail message:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}