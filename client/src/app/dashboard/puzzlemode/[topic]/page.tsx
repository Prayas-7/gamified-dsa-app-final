'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

import { getChallengesByTopic } from '@/src/lib/strapi';
import { puzzleKind } from '@/src/lib/puzzleKind';
import SelectionSortPuzzle from '@/src/components/game/SelectionSortPuzzle';
import PuzzleView from '@/src/components/game/PuzzleView';
import LinearSearchPuzzle from '@/src/components/game/LinearPuzzle';
import LinkedListPuzzle from '@/src/components/game/LinkedListPuzzle';
import BinaryTreePuzzle from '@/src/components/game/TreePuzzle';
import StackQueuePuzzle from '@/src/components/game/StackPuzzle'; 
import StatsHeader from '@/src/components/dashboard/StatsHeader';
import SummaryView from '@/src/components/game/SummaryView';
import { PuzzleStage, SummaryStage } from '@/src/types/game';

export default function ChallengePracticePage() {
  const { topic } = useParams();
  const currentTopic = (Array.isArray(topic) ? topic[0] : topic) || '';

  const [pool, setPool] = useState<PuzzleStage[] | null>(null); // null = still loading
  const [puzzleData, setPuzzleData] = useState<PuzzleStage | null>(null);
  const [failed, setFailed] = useState(false);
  const [streak, setStreak] = useState(0);
  const [nonce, setNonce] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const streakRef = useRef(0);
  const seenRef = useRef<Set<string>>(new Set());

  // Random puzzle the player has not seen yet; starts over once all have been shown
  const pickNext = useCallback((all: PuzzleStage[]) => {
    let fresh = all.filter((p) => !seenRef.current.has(p.id));
    if (!fresh.length) {
      seenRef.current.clear();
      fresh = all;
    }
    const next = fresh[Math.floor(Math.random() * fresh.length)];
    seenRef.current.add(next.id);
    setPuzzleData(next);
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getChallengesByTopic(currentTopic)
      .then((all) => {
        if (cancelled) return;
        setPool(all);
        if (all.length) pickNext(all);
      })
      .catch((err) => {
        console.error('Challenge fetch failed:', err);
        if (!cancelled) setFailed(true);
      });
    return () => { cancelled = true; };
  }, [currentTopic, attempt, pickNext]);

  const handleSuccess = useCallback(() => {
    const next = streakRef.current + 1;
    streakRef.current = next;
    setStreak(next);
    if (next % 5 === 0) setShowSummary(true);
    else if (pool) pickNext(pool);
  }, [pool, pickNext]);

  const handleFail = useCallback(() => {
    streakRef.current = 0;
    setStreak(0);
  }, []);

  // CMS unreachable, or no published challenges for this topic: say so instead of a blank screen
  if (failed || pool?.length === 0) {
    return (
      <div className="fixed inset-0 z-100 flex flex-col items-center justify-center gap-4 px-4 text-center bg-background">
        <h1 className="text-2xl font-bold">{failed ? 'Challenges are unavailable' : 'No challenges yet'}</h1>
        <p className="text-muted-foreground max-w-md">
          {failed ? 'The content server did not respond.' : 'No challenges have been published for this topic.'}
        </p>
        <div className="flex gap-3">
          {failed && (
            <button onClick={() => { setFailed(false); setAttempt((n) => n + 1); }} className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-bold">
              Try again
            </button>
          )}
          <Link href="/dashboard/challenges" className="px-6 py-2 rounded-xl border border-border font-bold">Back</Link>
        </div>
      </div>
    );
  }

  if (!puzzleData) {
    return <div className="flex items-center justify-center h-screen bg-background font-bold animate-pulse">Loading challenge...</div>;
  }

  const renderPuzzle = () => {
    const props = { data: puzzleData, onComplete: handleSuccess, onFail: handleFail };
    switch (puzzleKind(currentTopic, puzzleData)) {
      case 'linked-list': return <LinkedListPuzzle {...props} />;
      case 'tree': return <BinaryTreePuzzle {...props} />;
      case 'linear-search': return <LinearSearchPuzzle {...props} />;
      case 'stack': return <StackQueuePuzzle {...props} />;
      case 'selection-sort': return <SelectionSortPuzzle {...props} />;
      default: return <PuzzleView {...props} />;
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex flex-col bg-background text-foreground overflow-hidden">
      {!showSummary && (
        <header className="flex items-center justify-between px-8 py-4 border-b border-border bg-card/50">
          <Link href="/dashboard/challenges"><X className="w-6 h-6 text-muted-foreground hover:text-foreground" /></Link>
          <div className="flex flex-col items-center">
            <span className="text-indigo-500 font-black text-2xl">{streak}</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Streak</span>
          </div>
          <StatsHeader />
        </header>
      )}

      <main className="flex-1 flex items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {showSummary ? (
            <motion.div key="summary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full">
              <SummaryView data={{ id: 'practice-summary', type: 'summary', xpReward: 50, mode: 'practice' } as SummaryStage} />
            </motion.div>
          ) : (
            <motion.div
              key={`${puzzleData.id}-${nonce}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-6xl max-h-full overflow-y-auto"
            >
              {renderPuzzle()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}