import { nanoid } from 'nanoid';
import { SignJWT, jwtVerify } from 'jose';

// --- CSRF Protection ---

const CSRF_SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET || 'default-super-secret-key-for-csrf-32-bytes');
const CSRF_COOKIE_NAME = 'csrf_token';
const CSRF_HEADER_NAME = 'X-CSRF-Token';

/**
 * Generates a CSRF token signed with a secret key.
 * This token is stateless and contains a salt to prevent BREACH attacks.
 * @returns {Promise<string>} The generated CSRF token.
 */
export async function generateCsrfToken(): Promise<string> {
  const salt = nanoid(16);
  const token = await new SignJWT({ salt })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h') // Tokens are valid for 24 hours
    .sign(CSRF_SECRET_KEY);
  return token;
}

/**
 * Validates a CSRF token from the request header against the one in the cookie.
 * @param {Request} request - The incoming request object.
 * @returns {Promise<boolean>} True if the token is valid, false otherwise.
 */
export async function validateCsrfToken(request: Request): Promise<boolean> {
  const tokenFromHeader = request.headers.get(CSRF_HEADER_NAME);
  const cookieHeader = request.headers.get('Cookie');
  
  let tokenFromCookie: string | undefined;
  if (cookieHeader) {
    const cookies = parseCookies(cookieHeader);
    tokenFromCookie = cookies[CSRF_COOKIE_NAME];
  }

  if (!tokenFromHeader || !tokenFromCookie || tokenFromHeader !== tokenFromCookie) {
    console.warn('CSRF token mismatch or missing.');
    return false;
  }

  try {
    await jwtVerify(tokenFromHeader, CSRF_SECRET_KEY, { algorithms: ['HS256'] });
    return true;
  } catch (error) {
    if (error instanceof Error) {
      console.error('CSRF token validation failed:', error.message);
    } else {
      console.error('An unknown error occurred during CSRF token validation.');
    }
    return false;
  }
}

/**
 * Simple cookie parser for extracting cookies from the Cookie header
 * @param {string} cookieHeader - The Cookie header string
 * @returns {Record<string, string>} Parsed cookies as key-value pairs
 */
function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  cookieHeader.split(';').forEach(cookie => {
    const [name, ...rest] = cookie.trim().split('=');
    if (name && rest.length > 0) {
      cookies[name] = rest.join('=');
    }
  });
  return cookies;
}

// --- Rate Limiting (Token Bucket Algorithm) ---

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const rateLimitStore = new Map<string, TokenBucket>();

interface RateLimiterOptions {
  capacity: number; // Max tokens in the bucket
  refillRate: number; // Tokens to add per second
}

/**
 * A simple in-memory rate limiter using the token bucket algorithm.
 * NOTE: This is not suitable for distributed systems. For production scaling,
 * consider a solution like Redis.
 */
export class RateLimiter {
  private capacity: number;
  private refillRate: number; // tokens per second

  constructor(options: RateLimiterOptions) {
    this.capacity = options.capacity;
    this.refillRate = options.refillRate;
  }

  /**
   * Attempts to consume a token for a given identifier (e.g., IP address).
   * @param {string} identifier - A unique identifier for the client (e.g., IP address).
   * @returns {boolean} True if the request is allowed, false if it's rate-limited.
   */
  consume(identifier: string): boolean {
    const now = Date.now();
    let bucket = rateLimitStore.get(identifier);

    if (!bucket) {
      bucket = { tokens: this.capacity, lastRefill: now };
    }

    // Refill tokens based on elapsed time
    const elapsedSeconds = (now - bucket.lastRefill) / 1000;
    const tokensToAdd = elapsedSeconds * this.refillRate;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + tokensToAdd);
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      rateLimitStore.set(identifier, bucket);
      return true; // Request allowed
    } else {
      rateLimitStore.set(identifier, bucket);
      console.warn(`Rate limit exceeded for identifier: ${identifier}`);
      return false; // Request denied
    }
  }
}

// --- Input Sanitization ---

const htmlTagRegex = /[<>]/g;
const replacements: Record<string, string> = {
  '<': '&lt;',
  '>': '&gt;',
};

/**
 * Sanitizes a string by escaping HTML characters to prevent XSS.
 * @param {string} input - The string to sanitize.
 * @returns {string} The sanitized string.
 */
function sanitizeString(input: string): string {
  return input.replace(htmlTagRegex, (tag) => replacements[tag] || tag);
}

/**
 * Recursively sanitizes user-generated content within an object or array.
 * It sanitizes all string values.
 * @param {T} data - The data to sanitize (can be any type).
 * @returns {T} The sanitized data.
 */
export function sanitizeInput<T>(data: T): T {
  if (typeof data === 'string') {
    return sanitizeString(data) as T;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeInput(item)) as T;
  }

  if (data !== null && typeof data === 'object') {
    const sanitizedObject: { [key: string]: any } = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitizedObject[key] = sanitizeInput((data as any)[key]);
      }
    }
    return sanitizedObject as T;
  }

  return data;
}

/**
 * Extracts client IP address from request headers, checking common proxy headers
 * @param {Request} request - The request object
 * @returns {string} The client IP address or 'unknown_ip' if not found
 */
function getClientIP(request: Request): string {
  // Check common headers used by proxies and load balancers
  const xForwardedFor = request.headers.get('x-forwarded-for');
  if (xForwardedFor) {
    // Take the first IP from the comma-separated list
    return xForwardedFor.split(',')[0].trim();
  }

  const xRealIP = request.headers.get('x-real-ip');
  if (xRealIP) {
    return xRealIP.trim();
  }

  const xClientIP = request.headers.get('x-client-ip');
  if (xClientIP) {
    return xClientIP.trim();
  }

  // Fallback to unknown if no IP found
  return 'unknown_ip';
}

// --- Security Middleware for Endpoints ---

type EndpointHandler = (request: Request) => Promise<Response>;

interface SecurityMiddlewareOptions {
  rateLimiter?: RateLimiter;
  csrfProtection?: boolean;
}

/**
 * A middleware that wraps an endpoint handler to apply security measures.
 * @param {EndpointHandler} handler - The original endpoint handler.
 * @param {SecurityMiddlewareOptions} options - Configuration for security checks.
 * @returns {EndpointHandler} The wrapped handler with security checks.
 */
export function withSecurity(handler: EndpointHandler, options: SecurityMiddlewareOptions): EndpointHandler {
  return async (request: Request) => {
    // 1. Rate Limiting
    if (options.rateLimiter) {
      const identifier = getClientIP(request);
      if (!options.rateLimiter.consume(identifier)) {
        return new Response(JSON.stringify({ error: 'Too many requests' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // 2. CSRF Protection (for non-GET requests)
    if (options.csrfProtection && request.method !== 'GET' && request.method !== 'HEAD' && request.method !== 'OPTIONS') {
      const isCsrfValid = await validateCsrfToken(request);
      if (!isCsrfValid) {
        return new Response(JSON.stringify({ error: 'Invalid CSRF token' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // 3. Input Sanitization (for requests with a body)
    let sanitizedRequest = request;
    if (request.body && (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH')) {
      try {
        // Clone the request to avoid consuming the body stream
        const clonedRequest = request.clone();
        const contentType = request.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          const body = await clonedRequest.json();
          const sanitizedBody = sanitizeInput(body);
          
          // Create a new request with the sanitized body
          sanitizedRequest = new Request(request.url, {
            method: request.method,
            headers: request.headers,
            body: JSON.stringify(sanitizedBody),
          });
        }
      } catch (error) {
        // If body parsing fails, continue with original request
        console.warn('Failed to sanitize request body:', error instanceof Error ? error.message : 'Unknown error');
      }
    }

    return handler(sanitizedRequest);
  };
}