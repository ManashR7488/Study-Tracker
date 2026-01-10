import { useRef, useEffect, useCallback } from 'react';
import { STREAMING_CONFIG } from '../config/streaming';

/**
 * RAF-based scroll optimization for LangGraph streaming
 * Automatically pauses when user scrolls up to read history.
 * This is UI-level optimization; LangGraph handles agent-level streaming natively.
 * 
 * @param {Array} dependency - Dependency array to trigger scroll
 * @param {boolean} enabled - Whether auto-scroll is enabled
 * @returns {{ scrollRef: RefObject, scrollToBottom: Function, forceScroll: Function, isNearBottom: Function }}
 */
export default function useScrollToBottom(dependency = [], enabled = true) {
  const scrollRef = useRef(null);
  const rafIdRef = useRef(null);
  const lastScrollTimeRef = useRef(0);
  const isUserScrollingRef = useRef(false);

  /**
   * Check if scroll position is near bottom
   */
  const isNearBottom = useCallback(() => {
    if (!scrollRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    return scrollTop + clientHeight >= scrollHeight - STREAMING_CONFIG.SCROLL_THRESHOLD;
  }, []);

  /**
   * Scroll to bottom with debouncing and user scroll detection
   */
  const scrollToBottom = useCallback((force = false) => {
    if (!scrollRef.current || !enabled) return;

    // If user scrolled up and not forcing, skip auto-scroll
    if (!force && isUserScrollingRef.current && !isNearBottom()) {
      return;
    }

    // Debounce: use configurable delay
    const now = Date.now();
    if (now - lastScrollTimeRef.current < STREAMING_CONFIG.SCROLL_DEBOUNCE) {
      return;
    }
    lastScrollTimeRef.current = now;

    // Cancel pending RAF
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }

    // Schedule scroll with RAF
    rafIdRef.current = requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'auto', // Use 'auto' instead of 'smooth' during streaming
        });
        // Reset user scrolling flag when we scroll to bottom
        if (force || isNearBottom()) {
          isUserScrollingRef.current = false;
        }
      }
      rafIdRef.current = null;
    });
  }, [enabled, isNearBottom]);

  /**
   * Force scroll to bottom, ignoring user scroll state
   */
  const forceScroll = useCallback(() => {
    isUserScrollingRef.current = false;
    scrollToBottom(true);
  }, [scrollToBottom]);

  // Detect user scrolling
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;

    const handleScroll = () => {
      // If user scrolls away from bottom, mark as user scrolling
      if (!isNearBottom()) {
        isUserScrollingRef.current = true;
      } else {
        // If user scrolls back to bottom, resume auto-scroll
        isUserScrollingRef.current = false;
      }
    };

    element.addEventListener('scroll', handleScroll, { passive: true });
    return () => element.removeEventListener('scroll', handleScroll);
  }, [isNearBottom]);

  // Auto-scroll when dependency changes
  useEffect(() => {
    scrollToBottom();
  }, [...dependency, scrollToBottom]);

  // Cleanup RAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  return { scrollRef, scrollToBottom, forceScroll, isNearBottom };
}
