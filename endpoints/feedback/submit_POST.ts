import { db } from '../../helpers/db';
import { getServerUserSession } from '../../helpers/getServerUserSession';
import { schema, OutputType } from './submit_POST.schema';
import superjson from 'superjson';
import { nanoid } from 'nanoid';
import { withSecurity, RateLimiter } from '../../helpers/security';

// Rate limiter for feedback submissions - moderate rate limiting
const feedbackRateLimiter = new RateLimiter({
  capacity: 10, // Allow 10 feedback submissions
  refillRate: 1 / 300, // Refill 1 token every 5 minutes
});

async function handleFeedback(request: Request): Promise<Response> {
  try {
    const { user } = await getServerUserSession(request);
    const formData = await request.formData();
    
    const formValues: Record<string, unknown> = {};
    formData.forEach((value, key) => {
      // Don't process files here, handle them separately
      if (key !== 'files') {
        formValues[key] = value;
      }
    });

    const validatedInput = schema.parse(formValues);

    // Process file attachments with size validation
    const files = formData.getAll('files');
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file
    const MAX_TOTAL_SIZE = 50 * 1024 * 1024; // 50MB total
    
    let totalSize = 0;
    const fileAttachments = files.map(file => {
      if (file instanceof File) {
        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`File ${file.name} exceeds maximum size of 10MB`);
        }
        totalSize += file.size;
        if (totalSize > MAX_TOTAL_SIZE) {
          throw new Error('Total file size exceeds maximum of 50MB');
        }
        return { 
          name: file.name, 
          size: file.size, 
          type: file.type 
        };
      }
      return null;
    }).filter(Boolean);

    const ticketId = `TICKET-${nanoid(8).toUpperCase()}`;

    // Generate device info from user agent and other request headers
    const userAgent = request.headers.get('User-Agent') || '';
    const deviceInfo = {
      userAgent,
      timestamp: new Date().toISOString(),
      ...validatedInput.deviceInfo ? { additional: validatedInput.deviceInfo } : {}
    };

    // Insert into feedbackSubmissions table
    await db.insertInto('feedbackSubmissions').values({
      ticketId,
      userId: user.id,
      issueType: validatedInput.issueType,
      subject: validatedInput.subject,
      description: validatedInput.description,
      stepsToReproduce: validatedInput.stepsToReproduce || null,
      expectedBehavior: validatedInput.expectedBehavior || null,
      actualBehavior: validatedInput.actualBehavior || null,
      priority: validatedInput.priority,
      category: validatedInput.category,
      deviceInfo: deviceInfo,
      contactPreference: validatedInput.contactPreference,
      attachments: fileAttachments.length > 0 ? fileAttachments : null,
      status: 'new',
    }).execute();

    console.log(`Feedback submitted successfully with ticket ID: ${ticketId}`);

    const response: OutputType = {
      success: true,
      ticketId,
      message: 'Feedback submitted successfully.',
    };

    return new Response(superjson.stringify(response), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(superjson.stringify({ error: errorMessage }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// Apply security middleware with moderate rate limiting and CSRF protection
export const handle = withSecurity(handleFeedback, {
  rateLimiter: feedbackRateLimiter,
  csrfProtection: true,
});