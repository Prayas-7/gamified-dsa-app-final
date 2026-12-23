import React from 'react';
import { puzzleKind } from '../../shared/lib/puzzleKind';
import type { GraphStage, PuzzleStage } from '../../shared/types/game';
import type { PuzzleProps } from './types';
import { GenericPuzzle } from './puzzles/GenericPuzzle';
import { HashPuzzle } from './puzzles/HashPuzzle';
import { BinarySearchPuzzle, LinearSearchPuzzle } from './puzzles/SearchPuzzles';
import { BubbleSortPuzzle, SelectionSortPuzzle } from './puzzles/SortPuzzles';
import { StackPuzzle } from './puzzles/StackPuzzle';
import { LinkedListPuzzle } from './puzzles/LinkedListPuzzle';
import { TreePuzzle } from './puzzles/TreePuzzle';
import { GraphPuzzle } from './puzzles/GraphPuzzle';

type Props = Omit<PuzzleProps, 'stage'> & { topic: string; stage: PuzzleStage | GraphStage };

/** Picks the right native puzzle for a stage. Same decision rule as the website (shared/lib/puzzleKind). */
export function PuzzleHost({ topic, stage, ...rest }: Props) {
  if (stage.type === 'graph') return <GraphPuzzle stage={stage as unknown as PuzzleStage} {...rest} />;
  const puzzle = stage as PuzzleStage;
  const props = { stage: puzzle, ...rest };
  switch (puzzleKind(topic, puzzle)) {
    case 'linked-list': return <LinkedListPuzzle {...props} />;
    case 'tree': return <TreePuzzle {...props} />;
    case 'linear-search': return <LinearSearchPuzzle {...props} />;
    case 'binary-search': return <BinarySearchPuzzle {...props} />;
    case 'bubble-sort': return <BubbleSortPuzzle {...props} />;
    case 'selection-sort': return <SelectionSortPuzzle {...props} />;
    case 'hash-buckets': return <HashPuzzle {...props} />;
    case 'stack': return <StackPuzzle {...props} />;
    default: return <GenericPuzzle {...props} />;
  }
}
