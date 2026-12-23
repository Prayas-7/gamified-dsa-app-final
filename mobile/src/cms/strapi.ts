import { STRAPI_URL } from '../config';
import type { PuzzleStage } from '../shared/types/game';

// Strapi JSON fields sometimes arrive as strings
const parseJson = (value: unknown) => {
  if (typeof value !== 'string') return value ?? undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
};

export const cmsConfigured = () => STRAPI_URL.length > 0;

/** All published practice challenges for a topic. Throws if the CMS cannot be read. */
export async function getChallengesByTopic(topicId: string): Promise<PuzzleStage[]> {
  const url = `${STRAPI_URL}/api/challenges?filters[topic][topicId][$eq]=${encodeURIComponent(topicId)}&populate=*&pagination[pageSize]=100`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CMS responded ${res.status}`);
  const { data } = await res.json();

  return (data ?? [])
    .map((c: Record<string, unknown>) => ({
      id: String(c.id),
      type: 'puzzle' as const,
      instruction: (c.instruction as string) || 'Solve the puzzle.',
      initialState: parseJson(c.initialState),
      targetState: parseJson(c.targetState),
      targetValue: (c.targetValue as number | null) ?? undefined,
    }))
    // an entry without a usable starting state would crash the puzzle
    .filter((p: PuzzleStage) => Array.isArray(p.initialState) && p.initialState.length > 0);
}

/** Practice topics the CMS has content for (mirrors the website's Challenges page). */
export const PRACTICE_TOPICS = [
  { id: 'arrays', name: 'Arrays & Hashing' },
  { id: 'linked-lists', name: 'Linked Lists' },
  { id: 'trees', name: 'Binary Trees' },
  { id: 'stacks', name: 'Stacks' },
  { id: 'selection-sort', name: 'Selection Sort' },
];
