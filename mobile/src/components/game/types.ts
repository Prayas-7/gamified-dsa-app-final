import type { PuzzleStage } from '../../shared/types/game';

export interface PuzzleProps {
  stage: PuzzleStage;
  /** Called once when the puzzle is solved. */
  onSolved: () => void;
  /** Called when the player makes a mistake that costs a heart. */
  onMistake: () => void;
}
