export const levelFromXp = (xp: number): number => Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;

/**
 * Level is derived as floor(sqrt(xp / 100)) + 1 (same formula as the server),
 * so level L starts at 100 * (L - 1)^2 XP and the next level at 100 * L^2 XP.
 */
export function levelProgressPercent(xp: number, level: number): number {
  const start = 100 * (level - 1) ** 2;
  const end = 100 * level ** 2;
  if (end <= start) return 0;
  return Math.min(100, Math.max(0, ((xp - start) / (end - start)) * 100));
}
