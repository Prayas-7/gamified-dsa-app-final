'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLevelStore } from '../../../store/levelStore';
import { motion } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import Link from 'next/link';

// LEVEL DATA IMPORTS
import { arrayLevelData } from '../../../lib/levels/array';
import { linkedListLevelData } from '../../../lib/levels/linkedLists';
import { stacksLevelData } from '../../../lib/levels/stack';
import { linearSearchLevelData } from '../../../lib/levels/linearSearch';
import { binarySearchLevelData } from '../../../lib/levels/binarySearch';
import { bubbleSortLevelData } from '../../../lib/levels/bubbleSort';
import { selectionSortLevelData } from '../../../lib/levels/selectionSort';
import { hashTableLevelData } from '../../../lib/levels/hashTable';
import { treeLevelData } from '../../../lib/levels/trees';
import { graphLevelData } from '../../../lib/levels/graph';

// COMPONENT IMPORTS
import IntroView from '../../../components/game/IntroView';
import PuzzleView from '../../../components/game/PuzzleView';
import LinkedListPuzzle from '../../../components/game/LinkedListPuzzle';
import StackPuzzle from '../../../components/game/StackPuzzle';
import LinearSearchPuzzle from '../../../components/game/LinearPuzzle';
import BinarySearchPuzzle from '../../../components/game/BinaryPuzzle';
import BubbleSortPuzzle from '../../../components/game/BubblePuzzle';
import HashTablePuzzle from '../../../components/game/HashPuzzle';
import SelectionSortPuzzle from '../../../components/game/SelectionSortPuzzle';
import BinaryTreePuzzle from '../../../components/game/TreePuzzle';
import GraphPuzzle from '../../../components/game/GraphPuzzle';
import QuizView from '../../../components/game/QuizView';
import SummaryView from '../../../components/game/SummaryView';
import StatsHeader from '../../../components/dashboard/StatsHeader';
import SessionGate from '../../../components/SessionGate';
import { puzzleKind } from '../../../lib/puzzleKind';
import { isUnlocked } from '../../../lib/curriculum';
import { useUserStore } from '../../../store/useStore';

import { LevelStage } from '../../../types/game';

const LEVEL_MAP: Record<string, LevelStage[]> = {
  arrays: arrayLevelData,
  'linked-lists': linkedListLevelData,
  stacks: stacksLevelData,
  'stacks-queues': stacksLevelData,
  'linear-search': linearSearchLevelData,
  'binary-search': binarySearchLevelData,
  'bubble-sort': bubbleSortLevelData,
  'selection-sort': selectionSortLevelData,
  'hash-tables': hashTableLevelData,
  trees: treeLevelData,
  graph: graphLevelData,
  graphs: graphLevelData,
};

export default function LevelPage() {
  return (
    <SessionGate>
      <Level />
    </SessionGate>
  );
}

function Level() {
  const { topic } = useParams();
  const router = useRouter();
  const { currentStageIndex, stages, setStages, hearts } = useLevelStore();

  const currentTopic = (Array.isArray(topic) ? topic[0] : topic) || '';
  const levelStages = LEVEL_MAP[currentTopic];
  const completedLevels = useUserStore((s) => s.completedLevels);

  // Load on entry and EMPTY the store on exit. Without the cleanup, re-opening a level
  // briefly rendered wherever you had left it (e.g. its Summary screen, or "Game Over").
  useEffect(() => {
    if (!levelStages) return;
    setStages(levelStages);
    return () => setStages([]);
  }, [levelStages, setStages]);

  const currentStage = stages[currentStageIndex];

  // 0. Unknown or still-locked topic
  if (!levelStages || !isUnlocked(currentTopic, completedLevels)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground space-y-4 px-4 text-center">
        <h1 className="text-3xl font-extrabold">{levelStages ? 'Level locked' : 'Level not found'}</h1>
        {levelStages && <p className="text-muted-foreground">Finish the previous topic on the course map first.</p>}
        <Link href="/dashboard/course" className="px-6 py-3 bg-muted border border-border rounded-xl font-bold hover:bg-border transition-colors">
          Back to Course Map
        </Link>
      </div>
    );
  }

  // 1. Loading State
  // `stages !== levelStages` means the store does not hold this level yet.
  if (!currentStage || stages !== levelStages) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-muted-foreground space-y-4">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
        <p className="font-mono text-sm tracking-widest uppercase opacity-70">Loading level...</p>
      </div>
    );
  }

  // 2. Game Over State
  if (hearts === 0) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-background text-foreground px-4 text-center">
        <h1 className="text-5xl font-extrabold text-red-500 mb-2">Game Over</h1>
        <p className="text-muted-foreground mb-6 text-lg">You ran out of hearts.</p>
        <button
          onClick={() => setStages(levelStages)}
          className="mb-3 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold"
        >
          Try Again
        </button>
        <button
          onClick={() => router.push('/dashboard')}
          className="px-8 py-3 bg-muted border border-border rounded-xl font-bold hover:bg-border transition-colors"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* HEADER SECTION */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-background/80 backdrop-blur-md z-50">
        <Link href="/dashboard" className="p-2 hover:bg-muted rounded-full transition-colors">
          <X className="w-5 h-5" />
        </Link>

        <div className="flex-1 max-w-md mx-6 hidden sm:block">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{
                width: `${(currentStageIndex / stages.length) * 100}%`,
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </div>

        <StatsHeader showHearts />
      </header>

      {/* MAIN CONTENT AREA */}
      <main key={currentStage.id} className="container mx-auto px-4 py-8">
        
        {/* VIEW 1: INTRO */}
        {currentStage.type === 'intro' && <IntroView data={currentStage} />}

        {/* VIEW 2: GRAPH (New Logic Integration) */}
        {currentStage.type === 'graph' && <GraphPuzzle data={currentStage} />}

        {/* VIEW 3: PUZZLES, routed by data shape (see lib/puzzleKind) */}
        {(currentStage.type === 'puzzle' || currentStage.type === 'algorithm-puzzle') && (() => {
          switch (puzzleKind(currentTopic, currentStage)) {
            case 'linked-list': return <LinkedListPuzzle data={currentStage} />;
            case 'tree': return <BinaryTreePuzzle data={currentStage} />;
            case 'linear-search': return <LinearSearchPuzzle data={currentStage} />;
            case 'binary-search': return <BinarySearchPuzzle data={currentStage} />;
            case 'bubble-sort': return <BubbleSortPuzzle data={currentStage} />;
            case 'selection-sort': return <SelectionSortPuzzle data={currentStage} />;
            case 'hash-buckets': return <HashTablePuzzle data={currentStage} />;
            case 'stack': return <StackPuzzle data={currentStage} />;
            default: return <PuzzleView data={currentStage} />;
          }
        })()}

        {/* VIEW 4: QUIZ */}
        {currentStage.type === 'quiz' && <QuizView data={currentStage} />}

        {/* VIEW 5: SUMMARY */}
        {currentStage.type === 'summary' && <SummaryView data={currentStage} />}

      </main>
    </div>
  );
}