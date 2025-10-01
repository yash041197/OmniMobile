/**
 * Service Worker for PWA functionality with offline support and caching strategies
 */

const CACHE_NAME = 'omni-pa-v1';
const API_CACHE_NAME = 'omni-pa-api-v1';
const RUNTIME_CACHE_NAME = 'omni-pa-runtime-v1';

// Assets to cache during installation
const STATIC_ASSETS = [
  '/',
  '/static/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-192x192-maskable.png',
  '/icons/icon-512x512-maskable.png',
  '/icons/apple-touch-icon.png'
];

/**
 * Registers the service worker if supported by the browser
 */
export const registerServiceWorker = async (): Promise<void> => {
  if ('serviceWorker' in navigator) {
    try {
      // Create service worker from the template code
      const blob = new Blob([serviceWorkerCode], { type: 'application/javascript' });
      const serviceWorkerUrl = URL.createObjectURL(blob);
      
      const registration = await navigator.serviceWorker.register(serviceWorkerUrl);
      
      console.log('Service Worker registered successfully:', registration);
      
      // Listen for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is available, prompt user to refresh
              console.log('New service worker available. Please refresh the page.');
            }
          });
        }
      });
      
      // Clean up blob URL after registration
      URL.revokeObjectURL(serviceWorkerUrl);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  } else {
    console.log('Service Worker is not supported in this browser.');
  }
};

/**
 * Service Worker code as a template string
 */
export const serviceWorkerCode = `
const CACHE_NAME = '${CACHE_NAME}';
const API_CACHE_NAME = '${API_CACHE_NAME}';
const RUNTIME_CACHE_NAME = '${RUNTIME_CACHE_NAME}';

const STATIC_ASSETS = ${JSON.stringify(STATIC_ASSETS)};

// Install event - cache essential assets
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        console.log('Caching static assets...');
        await cache.addAll(STATIC_ASSETS);
        console.log('Static assets cached successfully');
        
        // Skip waiting to activate immediately
        await self.skipWaiting();
      } catch (error) {
        console.error('Failed to cache static assets:', error);
      }
    })()
  );
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  
  event.waitUntil(
    (async () => {
      try {
        const cacheNames = await caches.keys();
        const cachesToDelete = cacheNames.filter(cacheName => 
          cacheName !== CACHE_NAME && 
          cacheName !== API_CACHE_NAME && 
          cacheName !== RUNTIME_CACHE_NAME
        );
        
        await Promise.all(
          cachesToDelete.map(cacheName => {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          })
        );
        
        // Take control of all clients
        await self.clients.claim();
        console.log('Service Worker activated and ready');
      } catch (error) {
        console.error('Failed to cleanup old caches:', error);
      }
    })()
  );
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests and external resources
  if (request.method !== 'GET' || !url.origin.includes(self.location.origin)) {
    return;
  }
  
  // API requests - network-first strategy
  if (url.pathname.startsWith('/_api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }
  
  // Static assets - cache-first strategy
  if (isStaticAsset(url.pathname)) {
    event.respondWith(handleStaticAsset(request));
    return;
  }
  
  // Navigation requests - network-first with offline fallback
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }
  
  // Default: runtime cache with network fallback
  event.respondWith(handleRuntimeCache(request));
});

// Network-first strategy for API requests
async function handleApiRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(API_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Network failed for API request, trying cache:', request.url);
    
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return error response with helpful message
    return new Response(
      JSON.stringify({ 
        error: 'Network unavailable and no cached data found',
        offline: true,
        timestamp: new Date().toISOString()
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Cache-first strategy for static assets
async function handleStaticAsset(request) {
  try {
    // Try cache first
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback to network
    const networkResponse = await fetch(request);
    
    // Cache the response if successful
    if (networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.error('Failed to serve static asset:', request.url, error);
    
    // Return a fallback response for failed static assets
    return new Response('Asset unavailable offline', {
      status: 503,
      statusText: 'Service Unavailable'
    });
  }
}

// Network-first strategy for navigation requests
async function handleNavigation(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    // Cache successful navigation responses
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    console.log('Network failed for navigation, trying cache:', request.url);
    
    // Fallback to cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Fallback to cached home page
    const homeCache = await caches.match('/');
    if (homeCache) {
      return homeCache;
    }
    
    // Return offline page
    return new Response(
      \`<!DOCTYPE html>
      <html>
        <head>
          <title>Offline - OmniPA</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 2rem;
              background: #f8f9fa;
              color: #333;
              text-align: center;
            }
            .container {
              max-width: 400px;
              margin: 4rem auto;
            }
            .offline-icon {
              font-size: 4rem;
              margin-bottom: 1rem;
            }
            h1 {
              color: #1e293b;
              margin-bottom: 0.5rem;
            }
            p {
              color: #64748b;
              line-height: 1.6;
            }
            .retry-btn {
              background: #3b82f6;
              color: white;
              border: none;
              padding: 0.75rem 1.5rem;
              border-radius: 0.5rem;
              cursor: pointer;
              margin-top: 1rem;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="offline-icon">📱</div>
            <h1>You're Offline</h1>
            <p>No internet connection detected. Please check your connection and try again.</p>
            <button class="retry-btn" onclick="window.location.reload()">Try Again</button>
          </div>
        </body>
      </html>\`,
      {
        status: 200,
        headers: { 'Content-Type': 'text/html' }
      }
    );
  }
}

// Runtime cache with network fallback for other resources
async function handleRuntimeCache(request) {
  try {
    // Try network first
    const networkResponse = await fetch(request);
    
    // Cache successful responses
    if (networkResponse.ok) {
      const cache = await caches.open(RUNTIME_CACHE_NAME);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Fallback to cache
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return network error
    throw error;
  }
}

// Helper function to determine if a path is a static asset
function isStaticAsset(pathname) {
  return pathname.startsWith('/icons/') ||
         pathname.startsWith('/screenshots/') ||
         pathname.startsWith('/static/') ||
         pathname.endsWith('.png') ||
         pathname.endsWith('.jpg') ||
         pathname.endsWith('.jpeg') ||
         pathname.endsWith('.webp') ||
         pathname.endsWith('.svg') ||
         pathname.endsWith('.ico') ||
         pathname.endsWith('.css') ||
         pathname.endsWith('.js') ||
         pathname.endsWith('.woff') ||
         pathname.endsWith('.woff2') ||
         pathname.endsWith('.ttf') ||
         pathname.endsWith('.eot');
}

// Listen for messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

console.log('Service Worker script loaded');
`;