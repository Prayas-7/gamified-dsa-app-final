import { useCallback, useEffect, useRef } from 'react';

/**
 * setTimeout that is cancelled automatically when the component unmounts.
 * Without this, a pending "advance to next stage" timer keeps running after
 * the player leaves the level and can skip a stage in the next one.
 */
export function useSafeTimeout() {
  const ids = useRef<Set<number>>(new Set());

  useEffect(() => {
    const pending = ids.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id);
      fn();
    }, ms);
    ids.current.add(id);
    return id;
  }, []);
}
