/**
 * Helper function to consistently generate base URLs for OAuth redirects
 * and other server-side URL generation needs.
 */
export function getBaseUrl(request: Request): string {
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}