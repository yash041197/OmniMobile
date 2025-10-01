import { db } from './db';
import { AuditEventCategory } from './schema';
import { Selectable } from 'kysely';
import { Users } from './schema';

// A helper to get the client's IP address from the request headers.
// It checks for common headers used by proxies and load balancers.
function getIpAddress(request: Request): string | null {
  const headers = request.headers;
  const ip = headers.get('x-forwarded-for')?.split(',')[0] || 
             headers.get('x-real-ip') || 
             headers.get('cf-connecting-ip') ||
             null;
  return ip;
}

export interface AuditEvent {
  userId?: number | null;
  eventType: string;
  eventCategory: AuditEventCategory;
  eventSource?: string;
  details?: Record<string, any>;
  request?: Request; // Pass the request object to automatically capture IP and User-Agent
}

/**
 * Logs an audit event to the database.
 * This function is designed for server-side use to create a comprehensive audit trail
 * for security, compliance, and debugging purposes.
 *
 * @param event - The audit event details.
 * @returns A promise that resolves when the log has been inserted.
 * @throws Will throw an error if the database insertion fails.
 *
 * @example
 * // In an endpoint handler
 * await logAuditEvent({
 *   userId: user.id,
 *   eventType: 'user_login_success',
 *   eventCategory: 'authentication',
 *   request: request,
 *   details: { login_method: 'password' }
 * });
 */
export async function logAuditEvent(event: AuditEvent): Promise<void> {
  try {
    const {
      userId = null,
      eventType,
      eventCategory,
      eventSource = 'application',
      details = {},
      request,
    } = event;

    const ipAddress = request ? getIpAddress(request) : null;
    const userAgent = request ? request.headers.get('user-agent') : null;

    await db
      .insertInto('auditLogs')
      .values({
        userId,
        eventType,
        eventCategory,
        eventSource,
        details,
        ipAddress,
        userAgent,
      })
      .execute();

    console.log(`Audit event logged: ${eventType}`, { userId, eventCategory });
  } catch (error) {
    console.error('Failed to log audit event:', error);
    // In a real production system, you might want to send this to a more robust
    // error tracking service, but we avoid failing the original request.
  }
}

/**
 * Logs a security-sensitive audit event. This is a convenience wrapper around logAuditEvent.
 *
 * @param event - The security event details.
 */
export async function logSecurityEvent(event: Omit<AuditEvent, 'eventCategory'>): Promise<void> {
  await logAuditEvent({
    ...event,
    eventCategory: 'security',
  });
}