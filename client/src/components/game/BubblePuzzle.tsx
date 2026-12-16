'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLevelStore } from '../../store/levelStore';
import { PuzzleStage } from '../../types/game';
import { toast } from 'sonner';
import { RotateCcw } from 'lucide-react';

export default function BubbleSortPuzzle({ data }: { data: PuzzleStage }) {
  const { nextStage } = useLevelStore();
  const [items, setItems] = useState<number[]>(data.initialState as number[]);
  // Stable id per bar so swaps animate instead of unmount/remount
  const [ids, setIds] = useState<number[]>(() => (data.initialState as number[]).map((_, i) => i));
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  
  const maxValue = Math.max(...items);
  const isSorted = items.every((val, i) => i === 0 || items[i - 1] <= val);

  useEffect(() => {
    if (!isSorted) return;
    toast.success('Perfectly Sorted!', { icon: '✨' });
    const id = window.setTimeout(nextStage, 2000);
    return () => window.clearTimeout(id);
  }, [isSorted, nextStage]);

  const handleSwap = (index: number) => {
    if (isSorted) return;

    if (selectedIndex === null) {
      setSelectedIndex(index);
    } else {
      const i = selectedIndex;
      const j = index;
      if (Math.abs(i - j) !== 1) {
        toast.error('Invalid Move', { description: 'Bubble Sort only compares adjacent elements!' });
        setSelectedIndex(null);
        return;
      }
      
      const leftIdx = Math.min(i, j);
      const rightIdx = Math.max(i, j);

      if (items[leftIdx] <= items[rightIdx]) {
        toast.error('Wrong Logic!', { description: `No swap needed for ${items[leftIdx]} and ${items[rightIdx]}` });
      } else {
        const newItems = [...items];
        [newItems[leftIdx], newItems[rightIdx]] = [newItems[rightIdx], newItems[leftIdx]];
        setItems(newItems);
        setIds(prev => { const n = [...prev]; [n[leftIdx], n[rightIdx]] = [n[rightIdx], n[leftIdx]]; return n; });
        toast.success('Good swap!');
      }
      setSelectedIndex(null);
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-4xl mx-auto p-4 sm:p-8 text-foreground transition-colors duration-300">
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">Bubble Sort Challenge</h2>
        <p className="text-muted-foreground text-xs sm:text-sm max-w-md mx-auto">
          Sort the numbers by swapping adjacent elements. Click on two bars to compare and swap if needed. Can you sort them all?
        </p>
      </div>

      {/* Responsive Bar Area */}
      <div className="flex items-end justify-center gap-1 sm:gap-4 h-48 sm:h-64 w-full border-b border-border pb-4 mb-8">
        {items.map((value, i) => {
          const heightPercent = (value / maxValue) * 100;
          
          return (
            <div key={ids[i]} className="flex-1 flex flex-col items-center h-full justify-end relative">
              <motion.button
                layout
                onClick={() => handleSwap(i)}
                animate={{
                  height: `${heightPercent}%`,
                  backgroundColor: selectedIndex === i ? '#4f46e5' 
                                   : isSorted ? '#10b981' 
                                   : 'var(--border)'
                }}
                className={`w-full max-w-12.5 rounded-t-sm sm:rounded-t-lg ${selectedIndex === i ? 'ring-2 ring-indigo-500' : ''}`}
              >
                <span className="hidden sm:block text-[10px] font-bold mt-1">{value}</span>
              </motion.button>
              <span className="mt-2 text-[8px] sm:text-[10px] text-muted-foreground font-mono">Idx {i}</span>
            </div>
          );
        })}
      </div>

      <button 
        onClick={() => { setItems(data.initialState as number[]); setIds((data.initialState as number[]).map((_, i) => i)); setSelectedIndex(null); }}
        className="flex items-center gap-2 px-6 py-2 bg-card border border-border rounded-full text-sm font-bold hover:bg-muted/20"
      >
        <RotateCcw size={16}/> Reset Step
      </button>
    </div>
  );
}