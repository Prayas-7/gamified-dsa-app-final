import type { LevelStage } from '../shared/types/game';
import { arrayLevelData } from '../shared/lib/levels/array';
import { linkedListLevelData } from '../shared/lib/levels/linkedLists';
import { stacksLevelData } from '../shared/lib/levels/stack';
import { linearSearchLevelData } from '../shared/lib/levels/linearSearch';
import { binarySearchLevelData } from '../shared/lib/levels/binarySearch';
import { bubbleSortLevelData } from '../shared/lib/levels/bubbleSort';
import { selectionSortLevelData } from '../shared/lib/levels/selectionSort';
import { hashTableLevelData } from '../shared/lib/levels/hashTable';
import { treeLevelData } from '../shared/lib/levels/trees';
import { graphLevelData } from '../shared/lib/levels/graph';
import { canonicalTopic } from '../shared/lib/curriculum';

const LEVELS: Record<string, LevelStage[]> = {
  arrays: arrayLevelData,
  'linear-search': linearSearchLevelData,
  'binary-search': binarySearchLevelData,
  'bubble-sort': bubbleSortLevelData,
  'selection-sort': selectionSortLevelData,
  'linked-lists': linkedListLevelData,
  stacks: stacksLevelData,
  'hash-tables': hashTableLevelData,
  trees: treeLevelData,
  graphs: graphLevelData,
};

/** Stages of a level, or undefined for an unknown id. Accepts the same aliases as the server. */
export const getLevel = (id: string): LevelStage[] | undefined => LEVELS[canonicalTopic(id)];

export const levelXp = (id: string): number => {
  const summary = getLevel(id)?.find((s) => s.type === 'summary');
  return summary && summary.type === 'summary' ? summary.xpReward : 0;
};
