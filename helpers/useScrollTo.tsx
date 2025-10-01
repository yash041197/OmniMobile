import { useCallback } from 'react';

type ScrollToOptions = {
  behavior?: 'auto' | 'smooth';
  block?: 'start' | 'center' | 'end' | 'nearest';
  inline?: 'start' | 'center' | 'end' | 'nearest';
};

/**
 * A custom hook that provides a layout-stable function to scroll to an element.
 * It waits for the DOM to finish painting by using a double `requestAnimationFrame`
 * before attempting to scroll, which prevents race conditions with dynamic content.
 *
 * @example
 * const scrollTo = useScrollTo();
 *
 * // In a component:
 * <button onClick={() => scrollTo('#section-2')}>Go to Section 2</button>
 *
 * @returns A memoized function that takes a CSS selector and optional scroll options.
 */
export const useScrollTo = () => {
  const scrollTo = useCallback((selector: string, options?: ScrollToOptions) => {
    // The first requestAnimationFrame waits for the next repaint.
    requestAnimationFrame(() => {
      // The second requestAnimationFrame ensures that the layout has been calculated
      // and the paint has completed from the first frame. This is a robust way
      // to handle scrolling after dynamic content has been rendered.
      requestAnimationFrame(() => {
        try {
          const element = document.querySelector(selector);
          if (element) {
            element.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
              ...options,
            });
          } else {
            console.warn(`[useScrollTo] Element with selector "${selector}" not found.`);
          }
        } catch (error) {
          if (error instanceof Error) {
            console.error(`[useScrollTo] Invalid selector "${selector}":`, error.message);
          } else {
            console.error(`[useScrollTo] An unknown error occurred with selector "${selector}".`);
          }
        }
      });
    });
  }, []);

  return scrollTo;
};