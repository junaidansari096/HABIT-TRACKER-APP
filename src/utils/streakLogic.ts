import { getLocalDateString } from './dateUtils';

/**
 * Calculates the current and best streaks for a habit.
 * 
 * - A streak is the number of consecutive days a habit has been completed.
 * - If today is completed, the streak includes today and counts backwards.
 * - If today is not completed, but yesterday was completed, the streak includes yesterday and counts backwards (the streak is still active until midnight today).
 * - If neither today nor yesterday is completed, the streak is 0 (broken).
 * - Best streak is the longest consecutive chain of completions historically.
 */
export function calculateStreak(completedDates: string[]): {
  currentStreak: number;
  bestStreak: number;
} {
  if (completedDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const dateSet = new Set(completedDates);

  // 1. Calculate Best Streak (all-time high)
  // Sort unique completed dates chronologically
  const sortedDates = Array.from(dateSet).sort();
  let maxStreak = 0;
  let runningStreak = 0;
  let lastDate: Date | null = null;

  for (const dateStr of sortedDates) {
    // Parse using T00:00:00 to interpret date in local timezone
    const currentDate = new Date(dateStr + 'T00:00:00');
    
    if (lastDate === null) {
      runningStreak = 1;
    } else {
      const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        runningStreak += 1;
      } else if (diffDays > 1) {
        runningStreak = 1; // broken, restart from 1
      }
    }
    
    if (runningStreak > maxStreak) {
      maxStreak = runningStreak;
    }
    lastDate = currentDate;
  }

  // 2. Calculate Current Streak
  const todayStr = getLocalDateString(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterday);

  let currentStreak = 0;

  if (dateSet.has(todayStr)) {
    // If completed today, count backwards from today
    let checkDate = new Date();
    let checkStr = todayStr;
    while (dateSet.has(checkStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
      checkStr = getLocalDateString(checkDate);
    }
  } else if (dateSet.has(yesterdayStr)) {
    // If not completed today, but completed yesterday, count backwards from yesterday
    let checkDate = new Date();
    checkDate.setDate(checkDate.getDate() - 1); // Yesterday
    let checkStr = yesterdayStr;
    while (dateSet.has(checkStr)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
      checkStr = getLocalDateString(checkDate);
    }
  } else {
    // Missed yesterday and today
    currentStreak = 0;
  }

  // Ensure bestStreak is at least as large as currentStreak
  const bestStreak = Math.max(maxStreak, currentStreak);

  return { currentStreak, bestStreak };
}
