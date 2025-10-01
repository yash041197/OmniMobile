import { useEffect, useRef, useState } from 'react';
import styles from './useScrollAnimation.module.css';

/**
 * Configuration options for the useScrollAnimation hook.
 */
interface UseScrollAnimationOptions {
  /**
   * The CSS selector for elements to be animated within the container.
   * Defaults to `.animate-on-scroll`.
   */
  elementSelector?: string;
  /**
   * The CSS class to add when an element becomes visible.
   * Defaults to a class defined in the module CSS.
   */
  animationClass?: string;
  /**
   * The delay in milliseconds between each element's animation, creating a staggered effect.
   * Set to 0 to disable. Defaults to 150ms.
   */
  staggerDelay?: number;
  /**
   * Standard IntersectionObserver options to control when the animation triggers.
   */
  observerOptions?: IntersectionObserverInit;
  /**
   * If true, the animation will only run once per element.
   * If false, it will re-animate every time the element enters the viewport.
   * Defaults to true.
   */
  triggerOnce?: boolean;
}

/**
 * A premium, reusable React hook for applying smooth, performant, and accessible
 * scroll-triggered animations to elements. It leverages the Intersection Observer API
 * for efficiency and respects user preferences for reduced motion.
 *
 * @param options - Configuration for the animation behavior.
 * @returns A React ref object to be attached to the container element whose children will be animated.
 *
 * @example
 * ```tsx
 * import { useScrollAnimation } from '../helpers/useScrollAnimation';
 * import animationStyles from '../helpers/useScrollAnimation.module.css';
 *
 * const MyComponent = () => {
 *   const containerRef = useScrollAnimation({ staggerDelay: 200 });
 *
 *   return (
 *     <section ref={containerRef}>
 *       <h2 className={animationStyles.animateOnScroll}>Title</h2>
 *       <p className={animationStyles.animateOnScroll}>Paragraph 1</p>
 *       <p className={animationStyles.animateOnScroll}>Paragraph 2</p>
 *     </section>
 *   );
 * };
 * ```
 */
export const useScrollAnimation = (options: UseScrollAnimationOptions = {}) => {
  const {
    elementSelector = `.${styles.animateOnScroll}`,
    animationClass = styles.animate,
    staggerDelay = 150,
    observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    triggerOnce = true,
  } = options;

  const containerRef = useRef<HTMLElement>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Effect to detect user's preference for reduced motion.
  useEffect(() => {
    // Check on initial render
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mediaQuery.matches);

    // Listen for changes
    const handleChange = (event: MediaQueryListEvent) => {
      setIsReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    // Cleanup listener on component unmount
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Main effect for setting up the Intersection Observer.
  useEffect(() => {
    const container = containerRef.current;

    // Abort if there's no container or if the user prefers reduced motion.
    if (!container || isReducedMotion) {
      return;
    }

    const elementsToAnimate = Array.from(container.querySelectorAll(elementSelector));

    if (elementsToAnimate.length === 0) {
      console.warn(`useScrollAnimation: No elements found with selector "${elementSelector}".`);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      // Use requestAnimationFrame to batch DOM updates for better performance.
      requestAnimationFrame(() => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const element = entry.target as HTMLElement;
            element.classList.add(animationClass);
            // If triggerOnce is true, stop observing the element after it has animated.
            if (triggerOnce) {
              observer.unobserve(element);
            }
          } else {
            // If triggerOnce is false, remove the class to allow re-animation.
            if (!triggerOnce) {
              const element = entry.target as HTMLElement;
              element.classList.remove(animationClass);
            }
          }
        });
      });
    }, observerOptions);

    // Observe each target element and apply stagger delay if configured.
    elementsToAnimate.forEach((el, index) => {
      const element = el as HTMLElement;
      if (staggerDelay > 0) {
        // Use a CSS custom property for the animation delay.
        element.style.setProperty('--animation-delay', `${index * staggerDelay}ms`);
      }
      observer.observe(element);
    });

    // Cleanup observer on component unmount.
    return () => {
      observer.disconnect();
    };
  }, [
    isReducedMotion,
    elementSelector,
    animationClass,
    staggerDelay,
    observerOptions,
    triggerOnce,
  ]);

  return containerRef;
};