import { useEffect, useRef, useState } from 'react';

/**
 * Whether `ref`'s element is on (or within `rootMargin` of) the screen. For
 * the looping product demos in the mockup plates: offscreen they pause
 * instead of re-rendering every few hundred milliseconds where nobody can see
 * them — on a phone that's main-thread time taken from the page the reader
 * is actually looking at.
 *
 * Reads true until the first observation arrives (and always where
 * IntersectionObserver is missing), so a demo starts exactly as it always
 * has and only pauses once it's known to be offscreen.
 */
export function useOnScreen(ref, rootMargin = '160px') {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) setOnScreen(entry.isIntersecting);
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return onScreen;
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/**
 * A scripted demo's current step: index `i` holds for `durations[i]` ms,
 * then the next, looping. Runs only while `ref`'s element is on screen
 * (useOnScreen) and resumes where it paused. Under reduced motion it rests
 * on `reducedStep` and never ticks. `paused` holds the current step until it
 * is false again. `durations` must be a stable array (a module-level
 * constant).
 */
export function useStepLoop(ref, durations, reducedStep, paused = false) {
  const onScreen = useOnScreen(ref);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia?.(REDUCED_MOTION).matches) {
      setIndex(reducedStep);
      return undefined;
    }
    if (!onScreen || paused) return undefined;
    let timer;
    const schedule = () => {
      timer = setTimeout(() => {
        indexRef.current = (indexRef.current + 1) % durations.length;
        setIndex(indexRef.current);
        schedule();
      }, durations[indexRef.current]);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [onScreen, durations, reducedStep, paused]);

  return index;
}
