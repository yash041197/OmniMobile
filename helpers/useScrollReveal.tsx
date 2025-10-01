import { useRef, useEffect, useCallback } from 'react';
import styles from './useScrollReveal.module.css';

interface ScrollRevealOptions {
  threshold?: number;
  delay?: number; // in milliseconds
  rootMargin?: string;
}

// We use a map to cache observers based on their options to reuse them.
// The key is a stringified version of the options object.
const observerCache = new Map<string, IntersectionObserver>();

const handleIntersection: IntersectionObserverCallback = (entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const target = entry.target as HTMLElement;
      target.classList.add(styles.reveal);
      observer.unobserve(target);
    }
  });
};

const getObserver = (options: Required<Omit<ScrollRevealOptions, 'delay'>>): IntersectionObserver => {
  const optionsKey = JSON.stringify(options);
  if (observerCache.has(optionsKey)) {
    return observerCache.get(optionsKey)!;
  }

  const newObserver = new IntersectionObserver(handleIntersection, options);
  observerCache.set(optionsKey, newObserver);
  return newObserver;
};

/**
 * A reusable scroll reveal hook that provides a unified animation system.
 * It uses a shared IntersectionObserver for performance.
 *
 * @param options - Configuration for the observer.
 * @param options.threshold - The percentage of the element that needs to be visible to trigger the animation (0 to 1). Defaults to 0.1.
 * @param options.delay - The animation delay in milliseconds. Defaults to 0.
 * @param options.rootMargin - Margin around the root. Can be used to trigger animations earlier or later. Defaults to '0px'.
 * @returns A ref to be attached to the element you want to animate.
 */
export const useScrollReveal = <T extends HTMLElement = HTMLElement>({
  threshold = 0.1,
  delay = 0,
  rootMargin = '0px',
}: ScrollRevealOptions = {}) => {
  const elementRef = useRef<T | null>(null);

  const refCallback = useCallback((node: T | null) => {
    if (node) {
      elementRef.current = node;

      // Respects user's motion preferences
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (mediaQuery.matches) {
        node.classList.add(styles.reveal);
        return;
      }

      // Set initial styles for animation
      node.classList.add(styles.hidden);
      if (delay > 0) {
        node.style.setProperty('--animation-delay', `${delay}ms`);
      }

      const observer = getObserver({ threshold, rootMargin });
      observer.observe(node);
    }
  }, [threshold, delay, rootMargin]);

  useEffect(() => {
    const node = elementRef.current;
    // Cleanup function to unobserve the element when the component unmounts
    // or when dependencies of the hook change.
    return () => {
      if (node) {
        const observer = getObserver({ threshold, rootMargin });
        observer.unobserve(node);
      }
    };
  }, [threshold, rootMargin]); // Rerun effect only if observer options change

  return refCallback;
};