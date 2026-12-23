import { useCallback, useRef, useState } from 'react';
import { useSafeTimeout } from '../../../hooks/useSafeTimeout';

/** Feedback line + "solved" handling shared by every puzzle. */
export function usePuzzle(onSolved: () => void) {
  const [feedback, setFeedback] = useState<{ kind: 'error' | 'success' | 'info'; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const done = useRef(false);
  const later = useSafeTimeout();

  const solve = useCallback((text = 'Correct!') => {
    if (done.current) return;
    done.current = true;
    setSolved(true);
    setFeedback({ kind: 'success', text });
    later(onSolved, 900);
  }, [later, onSolved]);

  return { feedback, setFeedback, solved, solve };
}
