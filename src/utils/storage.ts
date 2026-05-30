import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit } from '../types';

const HABITS_STORAGE_KEY = '@habit_tracker_habits';

export async function loadHabits(): Promise<Habit[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(HABITS_STORAGE_KEY);
    if (jsonValue !== null) {
      return JSON.parse(jsonValue);
    }
    
    // Seed initial habits if storage is empty for a wow-first-run experience
    const initialHabits: Habit[] = [
      {
        id: '1',
        name: 'Drink Water (2L)',
        createdAt: new Date().toISOString(),
        completedDates: [
          getOffsetDateString(4),
          getOffsetDateString(3),
          getOffsetDateString(2),
          getOffsetDateString(1),
        ],
      },
      {
        id: '2',
        name: 'Read a Book',
        createdAt: new Date().toISOString(),
        completedDates: [
          getOffsetDateString(3),
          getOffsetDateString(2),
          getOffsetDateString(1),
          getOffsetDateString(0), // completed today too
        ],
      },
      {
        id: '3',
        name: 'Exercise 30 Mins',
        createdAt: new Date().toISOString(),
        completedDates: [
          getOffsetDateString(5),
          getOffsetDateString(4),
          getOffsetDateString(2),
          getOffsetDateString(1),
        ],
      },
    ];
    await saveHabits(initialHabits);
    return initialHabits;
  } catch (e) {
    console.error('Failed to load habits', e);
    return [];
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(habits);
    await AsyncStorage.setItem(HABITS_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Failed to save habits', e);
  }
}

// Helper to generate local date string offsets for seed data
function getOffsetDateString(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const date = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${date}`;
}
