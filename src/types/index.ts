export interface Habit {
  id: string;
  name: string;
  createdAt: string; // ISO string
  completedDates: string[]; // YYYY-MM-DD strings
}

export interface DayHistory {
  dateStr: string; // YYYY-MM-DD
  dayNum: number; // 1-31
  dayName: string; // "Mon", "Tue", etc.
  isCompleted: boolean;
  isToday: boolean;
}
