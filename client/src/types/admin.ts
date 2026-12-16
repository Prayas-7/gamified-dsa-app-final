export interface AdminSummary {
  activeUsers: number;
  totalCompletions: number;
  averageCompletion: number; // percent
  totalXP: number;
}

export interface LevelDist {
  level: string;
  students: number;
}

export interface PerformanceTrend {
  name: string;
  xp: number;
}

export interface AnalyticsData {
  success: boolean;
  averageXP: number;
  totalStudents: number;
  participationRate: number;
  levelDistribution: LevelDist[];
  performanceTrend: PerformanceTrend[];
}