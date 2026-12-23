export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'student' | 'admin';
  xp: number;
  level: number;
  streak: number;
  completedLevels: string[];
}

export interface Dashboard {
  username: string;
  xp: number;
  level: number;
  streak: number;
  completedLevels: string[];
  nextTopic: string; // a level id, or 'course-completed'
  activityGraph: { day: string; active: boolean }[];
}

export interface ProgressResult {
  success: boolean;
  xpAwarded: number;
  leveledUp: boolean;
  xp: number;
  level: number;
  streak: number;
  completedLevels: string[];
}

export interface LeaderboardEntry {
  _id: string;
  username: string;
  xp: number;
}
