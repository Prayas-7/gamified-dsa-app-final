import type { User } from '../api/types';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  current: number;
  needed: number;
  unlocked: boolean;
}

type Rule = { id: string; title: string; description: string; progress: (u: User) => [number, number] };

// Same badges and thresholds as the website
const RULES: Rule[] = [
  { id: 'first', title: 'Data Apprentice', description: 'Completed your first topic.', progress: (u) => [u.completedLevels.length, 1] },
  { id: 'arrays', title: 'Array Master', description: 'Mastered basic linear structures.', progress: (u) => [Number(u.completedLevels.includes('arrays')), 1] },
  { id: 'xp500', title: 'XP Grinder', description: 'Earned over 500 total XP.', progress: (u) => [u.xp, 500] },
  { id: 'three', title: 'Challenge Seeker', description: 'Completed three topics.', progress: (u) => [u.completedLevels.length, 3] },
  { id: 'lvl5', title: 'Logic Knight', description: 'Reached the Level 5 milestone.', progress: (u) => [u.level, 5] },
  { id: 'stacks', title: 'Stack Architect', description: 'Deep understanding of LIFO structures.', progress: (u) => [Number(u.completedLevels.includes('stacks')), 1] },
  { id: 'all', title: 'DSA Veteran', description: 'Completed all 10 topics.', progress: (u) => [u.completedLevels.length, 10] },
];

export function achievementsFor(user: Pick<User, 'xp' | 'level' | 'completedLevels'>): Achievement[] {
  return RULES.map((r) => {
    const [current, needed] = r.progress(user as User);
    return { id: r.id, title: r.title, description: r.description, current: Math.min(current, needed), needed, unlocked: current >= needed };
  });
}
