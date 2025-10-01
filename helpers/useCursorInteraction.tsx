import { useEffect, useRef } from 'react';
import styles from './useCursorInteraction.module.css';

interface CursorInteractionOptions {
  /**
   * The data attribute to identify interactive elements.
   * @default 'data-cursor-interactive'
   */
  interactiveAttribute?: string;
  /**
   * The data attribute to identify elements that should display a text cursor.
   * @default 'data-cursor-text'
   */
  textAttribute?: string;
}

/**
 * A hook that creates a premium, Apple-style cursor interaction effect.
 * It provides smooth cursor following and interactive highlights for elements.
 * This hook is a side-effect hook and does not return any value.
 * It should be called once in a high-level component like a page layout.
 *
 * @param {CursorInteractionOptions} options - Configuration options for the cursor.
 */
export const useCursorInteraction = (options: CursorInteractionOptions = {}) => {
  const {
    interactiveAttribute = 'data-cursor-interactive',
    textAttribute = 'data-cursor-text',
  } = options;

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const followerRef = useRef<HTMLDivElement | null>(null);
  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number | undefined>(undefined);

  // Target positions for the cursor
  const mousePos = useRef({ x: 0, y: 0 });
  // Smoothed positions for the follower
  const followerPos = useRef({ x: 0, y: 0 });
  // Damping factor for the follower's movement
  const damping = 0.1;

  useEffect(() => {
    // --- Accessibility and Environment Checks ---
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    if (prefersReducedMotion || isTouchDevice) {
      console.log('Cursor interaction disabled due to reduced motion preference or touch device.');
      return;
    }

    // --- Create Cursor Elements ---
    document.body.classList.add(styles.hideCursor);

    const cursor = document.createElement('div');
    cursor.className = styles.cursor;
    document.body.appendChild(cursor);
    cursorRef.current = cursor;

    const follower = document.createElement('div');
    follower.className = styles.cursorFollower;
    document.body.appendChild(follower);
    followerRef.current = follower;

    // --- Event Handlers ---
    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    const onMouseDown = () => {
      follower.classList.add(styles.active);
    };

    const onMouseUp = () => {
      follower.classList.remove(styles.active);
    };

    const onMouseEnterElement = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(`[${interactiveAttribute}]`)) {
        follower.classList.add(styles.interactive);
      }
      if (target.closest(`[${textAttribute}]`)) {
        follower.classList.add(styles.text);
      }
    };

    const onMouseLeaveElement = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest(`[${interactiveAttribute}]`)) {
        follower.classList.remove(styles.interactive);
      }
      if (target.closest(`[${textAttribute}]`)) {
        follower.classList.remove(styles.text);
      }
    };

    // --- Animation Loop ---
    const animate = (time: number) => {
      if (previousTimeRef.current !== undefined) {
        const deltaTime = time - previousTimeRef.current;
        
        // Linear interpolation for smooth following
        followerPos.current.x += (mousePos.current.x - followerPos.current.x) * damping * (deltaTime / 16.67); // Normalize damping based on 60fps
        followerPos.current.y += (mousePos.current.y - followerPos.current.y) * damping * (deltaTime / 16.67);

        if (followerRef.current) {
          followerRef.current.style.transform = `translate3d(${followerPos.current.x}px, ${followerPos.current.y}px, 0)`;
        }
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    };

    // --- Setup and Teardown ---
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseover', onMouseEnterElement);
    document.addEventListener('mouseout', onMouseLeaveElement);

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }

      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseover', onMouseEnterElement);
      document.removeEventListener('mouseout', onMouseLeaveElement);

      document.body.classList.remove(styles.hideCursor);
      cursor.remove();
      follower.remove();
    };
  }, [interactiveAttribute, textAttribute]); // Re-run if attributes change
};