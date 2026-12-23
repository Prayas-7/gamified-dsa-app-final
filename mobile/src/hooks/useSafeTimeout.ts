import { useCallback, useEffect, useRef } from 'react';

/**
 * setTimeout that is cancelled when the component unmounts.
 * Without this, "advance to the next stage in 1.5s" kept running after leaving a level
 * and could skip a stage of whatever screen came next.
 */
export function useSafeTimeout() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach(clearTimeout);
      active.clear();
    };
  }, []);

  return useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);
}
