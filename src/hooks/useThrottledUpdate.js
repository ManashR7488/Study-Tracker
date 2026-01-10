import { useRef, useEffect, useState } from 'react';

/**
 * Custom hook to throttle rapid value updates
 * Throttles rapid UI updates during LangGraph streaming to reduce React re-renders.
 * This is UI-level optimization; LangGraph handles agent-level streaming natively.
 * 
 * @param {any} value - Value to throttle
 * @param {number} delay - Delay in ms (default 100ms)
 * @param {boolean} immediate - Fire immediately on first change
 * @returns {any} Throttled value
 */
export default function useThrottledUpdate(value, delay = 100, immediate = false) {
  const [throttledValue, setThrottledValue] = useState(value);
  const pendingValueRef = useRef(value);
  const timerRef = useRef(null);
  const isFirstRef = useRef(true);

  useEffect(() => {
    pendingValueRef.current = value;

    // Immediate mode: update instantly on first change
    if (immediate && isFirstRef.current) {
      setThrottledValue(value);
      isFirstRef.current = false;
      return;
    }

    // Clear existing timer
    if (timerRef.current) {
      return;
    }

    // Set new timer
    timerRef.current = setTimeout(() => {
      setThrottledValue(pendingValueRef.current);
      timerRef.current = null;
    }, delay);

    // Cleanup
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [value, delay, immediate]);

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return throttledValue;
}
