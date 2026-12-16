'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import { SummaryStage } from '../../types/game';
import { Trophy, ArrowRight } from 'lucide-react';
import { useUserStore } from '../../store/useStore';
import api from '../../lib/axios';
import confetti from 'canvas-confetti';
import LevelUpModal from './levelUp';

export default function SummaryView({ data }: { data: SummaryStage }) {
  const router = useRouter();
  const params = useParams();
  const { syncProgress, pendingLevelUp, clearLevelUp } = useUserStore();

  const [showLevelUp, setShowLevelUp] = useState(false);
  // null while saving; afterwards the XP the server actually awarded
  const [awarded, setAwarded] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<'saving' | 'saved' | 'login' | 'error'>('saving');
  const hasSaved = useRef(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (hasSaved.current) return; // StrictMode runs effects twice; save only once per attempt
    hasSaved.current = true;

    const topicId = Array.isArray(params.topic) ? params.topic[0] : params.topic;
    if (!topicId) return;

    if (attempt === 0) confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });

    // The server decides the XP (first completion only); we just report which level and mode.
    const saveProgress = async () => {
      try {
        const res = await api.post('/game/progress', {
          levelId: topicId,
          mode: data.mode === 'practice' ? 'practice' : 'story',
        });
        syncProgress({
          xp: res.data.xp,
          level: res.data.level,
          streak: res.data.streak,
          completedLevels: res.data.completedLevels,
        });
        setAwarded(res.data.xpAwarded);
        setSaveState('saved');
      } catch (error) {
        console.error('Save failed', error);
        setSaveState((error as { response?: { status?: number } })?.response?.status === 401 ? 'login' : 'error');
      }
    };

    saveProgress();
  }, [attempt, data.mode, params.topic, syncProgress]);

  // Show the level-up modal shortly after the summary, and cancel if the user leaves first
  useEffect(() => {
    if (pendingLevelUp === null) return;
    const id = window.setTimeout(() => setShowLevelUp(true), 900);
    return () => window.clearTimeout(id);
  }, [pendingLevelUp]);

  const closeLevelUp = () => {
    setShowLevelUp(false);
    clearLevelUp();
  };

  return (
    <>
      <AnimatePresence>
        {showLevelUp && pendingLevelUp !== null && (
          <LevelUpModal newLevel={pendingLevelUp} onClose={closeLevelUp} />
        )}
      </AnimatePresence>

      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        {/* Trophy Icon */}
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="w-24 h-24 md:w-32 md:h-32 bg-amber-500/10 rounded-full flex items-center justify-center mb-6 border-2 border-amber-500/30"
        >
          <Trophy className="w-12 h-12 md:w-16 md:h-16 text-amber-600" />
        </motion.div>

        {/* Victory Text */}
        <h1 className="text-3xl md:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-linear-to-r from-amber-600 to-orange-500">
          Level Complete!
        </h1>
        
        <p className="text-lg text-muted-foreground mb-8" aria-live="polite">
          {saveState === 'saving' && 'Saving your progress...'}
          {saveState === 'saved' && awarded !== null && awarded > 0 && (
            <>You earned <strong className="text-foreground font-bold">{awarded} XP</strong>.</>
          )}
          {saveState === 'saved' && awarded === 0 && 'Nice work! You already earned XP for this one, so no extra XP this time.'}
          {saveState === 'login' && 'Log in to save your progress and earn XP.'}
          {saveState === 'error' && 'Could not save your progress. Check your connection and try again later.'}
        </p>

        {saveState === 'error' && (
          <button
            onClick={() => { hasSaved.current = false; setSaveState('saving'); setAttempt((n) => n + 1); }}
            className="mb-4 px-6 py-2 rounded-xl border border-border font-bold"
          >
            Retry saving
          </button>
        )}

        {/* Navigation */}
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-transform active:scale-95"
        >
          Return to Map <ArrowRight size={20} />
        </button>
      </div>
    </>
  );
}