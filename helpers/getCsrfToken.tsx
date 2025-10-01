/**
 * Extracts the CSRF token from various common locations in the browser.
 * This function is intended for client-side use only.
 *
 * @param {string} [tokenName='csrf_token'] - The primary name to search for the CSRF token.
 * @returns {string | null} The CSRF token value, or null if not found or if run on the server-side.
 */
export const getCsrfToken = (tokenName: string = 'csrf_token'): string | null => {
  // This function is only for the browser environment
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    console.warn("getCsrfToken was called in a non-browser environment. Returning null.");
    return null;
  }

  // Common CSRF token name patterns
  const commonTokenNames = [
    tokenName,
    'csrf_token',
    'csrf-token',
    '_token',
    'x-csrf-token',
    'xsrf-token',
    'authenticity_token'
  ];

  try {
    // 1. Check cookies first (existing implementation)
    const cookies = document.cookie.split(';');
    for (const name of commonTokenNames) {
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.startsWith(name + '=')) {
          const token = cookie.substring(name.length + 1);
          if (token) {
            console.log(`CSRF token found in cookie: ${name}`);
            return decodeURIComponent(token);
          }
        }
      }
    }

    // 2. Check meta tags
    for (const name of commonTokenNames) {
      // Try different meta tag attribute patterns
      const metaSelectors = [
        `meta[name="${name}"]`,
        `meta[name="${name.replace('_', '-')}"]`,
        `meta[name="${name.replace('-', '_')}"]`,
        `meta[property="${name}"]`,
        `meta[http-equiv="${name}"]`
      ];

      for (const selector of metaSelectors) {
        const metaTag = document.querySelector(selector);
        if (metaTag) {
          const content = metaTag.getAttribute('content');
          if (content) {
            console.log(`CSRF token found in meta tag: ${selector}`);
            return content;
          }
        }
      }
    }

    // 3. Check data attributes on html and body elements
    const elements = [document.documentElement, document.body];
    for (const element of elements) {
      if (element) {
        for (const name of commonTokenNames) {
          // Convert to camelCase for dataset access
          const camelCaseName = name.replace(/[-_](.)/g, (_, letter) => letter.toUpperCase());
          const kebabCaseName = name.replace(/_/g, '-');
          
          // Try dataset access
          if (element.dataset[camelCaseName]) {
            console.log(`CSRF token found in data attribute: data-${kebabCaseName}`);
            return element.dataset[camelCaseName]!;
          }
          
          // Try direct attribute access
          const attrValue = element.getAttribute(`data-${kebabCaseName}`);
          if (attrValue) {
            console.log(`CSRF token found in data attribute: data-${kebabCaseName}`);
            return attrValue;
          }
        }
      }
    }

    // 4. Check localStorage
    for (const name of commonTokenNames) {
      try {
        const token = localStorage.getItem(name);
        if (token) {
          console.log(`CSRF token found in localStorage: ${name}`);
          return token;
        }
      } catch (error) {
        // localStorage might not be available, continue
      }
    }

    // 5. Check sessionStorage
    for (const name of commonTokenNames) {
      try {
        const token = sessionStorage.getItem(name);
        if (token) {
          console.log(`CSRF token found in sessionStorage: ${name}`);
          return token;
        }
      } catch (error) {
        // sessionStorage might not be available, continue
      }
    }

    // 6. Check for hidden form inputs (common in Rails and other frameworks)
    for (const name of commonTokenNames) {
      const input = document.querySelector(`input[name="${name}"][type="hidden"]`);
      if (input) {
        const value = (input as HTMLInputElement).value;
        if (value) {
          console.log(`CSRF token found in hidden form input: ${name}`);
          return value;
        }
      }
    }

    // 7. Check for window object properties (sometimes frameworks expose tokens globally)
    if (typeof window === 'object') {
      for (const name of commonTokenNames) {
        // Check various casing patterns
        const patterns = [
          name,
          name.toUpperCase(),
          name.replace(/-/g, '_').toUpperCase(),
          name.replace(/_/g, '').toLowerCase() + 'token',
          name.replace(/-/g, '').toLowerCase() + 'token'
        ];

        for (const pattern of patterns) {
          const windowToken = (window as any)[pattern];
          if (typeof windowToken === 'string' && windowToken) {
            console.log(`CSRF token found in window object: ${pattern}`);
            return windowToken;
          }
        }
      }
    }

  } catch (error) {
    console.error("Failed to retrieve CSRF token:", error);
    return null;
  }

  console.warn(`CSRF token not found in any common location. Searched for patterns: ${commonTokenNames.join(', ')}`);
  return null;
};