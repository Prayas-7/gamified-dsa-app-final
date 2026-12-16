import { PuzzleStage } from '../types/game';

const STRAPI_URL = `${process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337'}/api`;

// Strapi JSON fields sometimes arrive as strings
const parseJson = (value: unknown) => {
  if (typeof value !== 'string') return value ?? undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
};

/** All published practice challenges for a topic. Throws if the CMS cannot be read. */
export async function getChallengesByTopic(topicId: string): Promise<PuzzleStage[]> {
  const res = await fetch(
    `${STRAPI_URL}/challenges?filters[topic][topicId][$eq]=${encodeURIComponent(topicId)}&populate=*&pagination[pageSize]=100`,
    { cache: 'no-store' },
  );
  if (!res.ok) throw new Error(`CMS responded ${res.status}`);
  const { data } = await res.json();

  return (data ?? [])
    .map((c: Record<string, unknown>) => ({
      id: String(c.id),
      type: 'puzzle',
      instruction: (c.instruction as string) || 'Solve the puzzle.',
      initialState: parseJson(c.initialState),
      targetState: parseJson(c.targetState),
      targetValue: (c.targetValue as number | null) ?? undefined,
    }))
    // an entry without a usable starting state would crash the puzzle
    .filter((p: PuzzleStage) => Array.isArray(p.initialState) && p.initialState.length > 0);
}
