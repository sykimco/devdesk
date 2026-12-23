export interface DailyWorkTime {
  workDate: string;
  totalSeconds: number;
}

export interface TimeTrackerSnapshot {
  projectId: string;
  workDate: string;
  totalSeconds: number;
  isRunning: boolean;
  startedAt: number | null;
}
