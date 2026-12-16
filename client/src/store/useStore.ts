import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { levelFromXp } from '../lib/xp';

export interface UserState {
  username: string;
  xp: number;
  level: number;
  streak: number;
  completedLevels: string[];
  /** Set only when the server reports a level-up after finishing a level; consumed by SummaryView. */
  pendingLevelUp: number | null;

  // Actions
  setUser: (user: { username: string; xp: number; level?: number; streak?: number; completedLevels: string[] }) => void;
  /** Apply the numbers the server returned after saving progress. */
  syncProgress: (p: { xp: number; level: number; streak?: number; completedLevels: string[] }) => void;
  clearLevelUp: () => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      username: 'Guest',
      xp: 0,
      level: 1,
      streak: 0,
      completedLevels: [],
      pendingLevelUp: null,

      setUser: (user) => set({
        username: user.username,
        xp: user.xp,
        level: user.level || levelFromXp(user.xp),
        streak: user.streak ?? 0,
        completedLevels: user.completedLevels || [],
      }),

      syncProgress: (p) => set((state) => ({
        xp: p.xp,
        level: p.level,
        streak: p.streak ?? state.streak,
        completedLevels: p.completedLevels,
        pendingLevelUp: p.level > state.level ? p.level : state.pendingLevelUp,
      })),

      clearLevelUp: () => set({ pendingLevelUp: null }),

      logout: () => set({
        username: 'Guest',
        xp: 0,
        level: 1,
        streak: 0,
        completedLevels: [],
        pendingLevelUp: null,
      }),
    }),
    {
      name: 'gamified-dsa-user',
      // pendingLevelUp is a one-shot UI event, never persist it
      partialize: (s) => ({ username: s.username, xp: s.xp, level: s.level, streak: s.streak, completedLevels: s.completedLevels }),
    }
  )
);
