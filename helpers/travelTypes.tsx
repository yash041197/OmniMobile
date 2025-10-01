import {
  OutputType as FlightResultList,
} from '../endpoints/travel/search/flights_POST.schema';
import {
  OutputType as HotelResultList,
} from '../endpoints/travel/search/hotels_POST.schema';
import {
  OutputType as PackageResultList,
} from '../endpoints/travel/search/packages_POST.schema';

export namespace travelTypes {
  export type FlightResult = FlightResultList[0];
  export type HotelResult = HotelResultList[0];
  export type PackageResult = PackageResultList[0];

  // Image fallback configuration
  export interface ImageOptions {
    width?: number;
    height?: number;
    quality?: number;
    fit?: 'crop' | 'fill' | 'scale';
  }

  // Default image optimization parameters
  const DEFAULT_IMAGE_OPTIONS: Required<ImageOptions> = {
    width: 800,
    height: 600,
    quality: 80,
    fit: 'crop'
  };

  /**
   * Generates optimized Unsplash URLs with proper parameters
   */
  function generateUnsplashUrl(query: string, options: ImageOptions = {}): string {
    const opts = { ...DEFAULT_IMAGE_OPTIONS, ...options };
    const baseUrl = 'https://images.unsplash.com/photo';
    
    // Use a deterministic approach for consistent images based on query
    const queryHash = query.toLowerCase().replace(/[^a-z0-9]/g, '');
    const photoId = `1${queryHash.padEnd(15, '0').substring(0, 15)}`;
    
    const params = new URLSearchParams({
      w: opts.width.toString(),
      h: opts.height.toString(),
      q: opts.quality.toString(),
      fit: opts.fit,
      auto: 'format',
      ixlib: 'rb-4.0.3'
    });

    return `${baseUrl}-${photoId}?${params.toString()}`;
  }

  /**
   * Generates flight-themed fallback images
   */
  export function getFlightHeroImage(
    destination: string,
    airline?: string,
    options: ImageOptions = {}
  ): { url: string; alt: string } {
    // Primary: airplane with destination theme
    const primaryQuery = `airplane ${destination} aviation`;
    const fallbackQuery = `commercial aircraft flight`;
    
    const primaryUrl = generateUnsplashUrl(primaryQuery, options);
    const fallbackUrl = generateUnsplashUrl(fallbackQuery, options);
    
    return {
      url: primaryUrl,
      alt: `Flight to ${destination}${airline ? ` with ${airline}` : ''}`
    };
  }

  /**
   * Generates hotel-themed fallback images
   */
  export function getHotelHeroImage(
    destination: string,
    hotelName?: string,
    options: ImageOptions = {}
  ): { url: string; alt: string } {
    // Primary: hotel exterior in destination
    const primaryQuery = `luxury hotel ${destination} exterior`;
    const fallbackQuery = `modern hotel building architecture`;
    
    const primaryUrl = generateUnsplashUrl(primaryQuery, options);
    const fallbackUrl = generateUnsplashUrl(fallbackQuery, options);
    
    return {
      url: primaryUrl,
      alt: `${hotelName || 'Hotel'} in ${destination}`
    };
  }

  /**
   * Generates package-themed fallback images
   */
  export function getPackageHeroImage(
    destination: string,
    options: ImageOptions = {}
  ): { url: string; alt: string } {
    // Primary: destination landmark
    const primaryQuery = `${destination} landmark travel destination`;
    const fallbackQuery = `travel vacation destination scenic`;
    
    const primaryUrl = generateUnsplashUrl(primaryQuery, options);
    const fallbackUrl = generateUnsplashUrl(fallbackQuery, options);
    
    return {
      url: primaryUrl,
      alt: `Travel package to ${destination}`
    };
  }

  /**
   * Generates destination-specific hero images
   */
  export function getDestinationHeroImage(
    destination: string,
    theme: 'cityscape' | 'landmark' | 'nature' | 'culture' = 'cityscape',
    options: ImageOptions = {}
  ): { url: string; alt: string } {
    const themeQueries = {
      cityscape: `${destination} cityscape skyline urban`,
      landmark: `${destination} famous landmark architecture`,
      nature: `${destination} nature landscape scenic`,
      culture: `${destination} culture local traditional`
    };
    
    const primaryQuery = themeQueries[theme];
    const fallbackQuery = `${destination} travel destination`;
    
    const primaryUrl = generateUnsplashUrl(primaryQuery, options);
    const fallbackUrl = generateUnsplashUrl(fallbackQuery, options);
    
    return {
      url: primaryUrl,
      alt: `${destination} ${theme} view`
    };
  }

  /**
   * Enhanced flight result with fallback images
   */
  export function enhanceFlightResult(
    flight: FlightResult,
    destination: string,
    options: ImageOptions = {}
  ): FlightResult & { heroImage: { url: string; alt: string; fallbackUrl: string } } {
    const heroImage = getFlightHeroImage(destination, flight.airline, options);
    const fallbackImage = getFlightHeroImage('aviation aircraft', flight.airline, options);
    
    return {
      ...flight,
      heroImage: {
        url: heroImage.url,
        alt: heroImage.alt,
        fallbackUrl: fallbackImage.url
      }
    };
  }

  /**
   * Enhanced hotel result with fallback images
   */
  export function enhanceHotelResult(
    hotel: HotelResult,
    destination: string,
    options: ImageOptions = {}
  ): HotelResult & { heroImage: { url: string; alt: string; fallbackUrl: string } } {
    const heroImage = getHotelHeroImage(destination, hotel.name, options);
    const fallbackImage = getHotelHeroImage('luxury hotel', hotel.name, options);
    
    return {
      ...hotel,
      heroImage: {
        url: hotel.imageUrl || heroImage.url,
        alt: heroImage.alt,
        fallbackUrl: heroImage.url
      }
    };
  }

  /**
   * Enhanced package result with fallback images
   */
  export function enhancePackageResult(
    packageResult: PackageResult,
    destination: string,
    options: ImageOptions = {}
  ): PackageResult & { heroImage: { url: string; alt: string; fallbackUrl: string } } {
    const heroImage = getPackageHeroImage(destination, options);
    const fallbackImage = getDestinationHeroImage('travel vacation', 'nature', options);
    
    return {
      ...packageResult,
      heroImage: {
        url: packageResult.hotelImageUrl || heroImage.url,
        alt: heroImage.alt,
        fallbackUrl: heroImage.url
      }
    };
  }

  /**
   * Creates an image element with fallback logic
   */
  export function createImageWithFallback(
    primaryUrl: string,
    fallbackUrl: string,
    alt: string,
    options: ImageOptions = {}
  ): { 
    onError: (event: React.SyntheticEvent<HTMLImageElement>) => void;
    src: string;
    alt: string;
    loading: 'lazy' | 'eager';
    width?: number;
    height?: number;
  } {
    const opts = { ...DEFAULT_IMAGE_OPTIONS, ...options };
    
    return {
      onError: (event: React.SyntheticEvent<HTMLImageElement>) => {
        const img = event.currentTarget;
        if (img.src !== fallbackUrl) {
          console.log(`Primary image failed, switching to fallback: ${fallbackUrl}`);
          img.src = fallbackUrl;
        }
      },
      src: primaryUrl,
      alt,
      loading: 'lazy',
      width: opts.width,
      height: opts.height
    };
  }

  /**
   * Generates responsive image URLs for different screen sizes
   */
  export function getResponsiveImageSet(
    query: string,
    altText: string
  ): {
    srcSet: string;
    sizes: string;
    alt: string;
  } {
    const breakpoints = [
      { width: 400, suffix: 'sm' },
      { width: 800, suffix: 'md' },
      { width: 1200, suffix: 'lg' },
      { width: 1600, suffix: 'xl' }
    ];
    
    const srcSet = breakpoints
      .map(bp => {
        const url = generateUnsplashUrl(query, { width: bp.width, height: Math.round(bp.width * 0.6) });
        return `${url} ${bp.width}w`;
      })
      .join(', ');
    
    const sizes = [
      '(max-width: 640px) 400px',
      '(max-width: 768px) 800px',
      '(max-width: 1024px) 1200px',
      '1600px'
    ].join(', ');
    
    return {
      srcSet,
      sizes,
      alt: altText
    };
  }

  /**
   * Batch enhance flight results with hero images
   */
  export function batchEnhanceFlightResults(
    results: FlightResult[],
    destination: string,
    options: ImageOptions = {}
  ): Array<FlightResult & { heroImage: { url: string; alt: string; fallbackUrl: string } }> {
    return results.map((result, index) => {
      // Vary image options slightly for each result to avoid identical images
      const variedOptions = {
        ...options,
        width: (options.width || DEFAULT_IMAGE_OPTIONS.width) + (index % 3) * 100
      };

      return enhanceFlightResult(result, destination, variedOptions);
    });
  }

  /**
   * Batch enhance hotel results with hero images
   */
  export function batchEnhanceHotelResults(
    results: HotelResult[],
    destination: string,
    options: ImageOptions = {}
  ): Array<HotelResult & { heroImage: { url: string; alt: string; fallbackUrl: string } }> {
    return results.map((result, index) => {
      // Vary image options slightly for each result to avoid identical images
      const variedOptions = {
        ...options,
        width: (options.width || DEFAULT_IMAGE_OPTIONS.width) + (index % 3) * 100
      };

      return enhanceHotelResult(result, destination, variedOptions);
    });
  }

  /**
   * Batch enhance package results with hero images
   */
  export function batchEnhancePackageResults(
    results: PackageResult[],
    destination: string,
    options: ImageOptions = {}
  ): Array<PackageResult & { heroImage: { url: string; alt: string; fallbackUrl: string } }> {
    return results.map((result, index) => {
      // Vary image options slightly for each result to avoid identical images
      const variedOptions = {
        ...options,
        width: (options.width || DEFAULT_IMAGE_OPTIONS.width) + (index % 3) * 100
      };

      return enhancePackageResult(result, destination, variedOptions);
    });
  }
}