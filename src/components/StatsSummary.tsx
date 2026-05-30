import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Habit } from '../types';
import { calculateStreak } from '../utils/streakLogic';
import { getLocalDateString } from '../utils/dateUtils';
import { Ionicons } from '@expo/vector-icons';

interface StatsSummaryProps {
  habits: Habit[];
}

export default function StatsSummary({ habits }: StatsSummaryProps) {
  const totalHabits = habits.length;
  const todayStr = getLocalDateString(new Date());
  
  const completedTodayCount = habits.filter(h => h.completedDates.includes(todayStr)).length;
  const completionPercentage = totalHabits > 0 ? Math.round((completedTodayCount / totalHabits) * 100) : 0;
  
  // Find the highest current streak and best streak
  let maxCurrentStreak = 0;
  let maxBestStreak = 0;
  
  habits.forEach(h => {
    const { currentStreak, bestStreak } = calculateStreak(h.completedDates);
    if (currentStreak > maxCurrentStreak) {
      maxCurrentStreak = currentStreak;
    }
    if (bestStreak > maxBestStreak) {
      maxBestStreak = bestStreak;
    }
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Progress</Text>
        <Text style={styles.subtitle}>Keep the momentum going!</Text>
      </View>
      
      <View style={styles.statsRow}>
        {/* Completion Stat */}
        <View style={styles.statCard}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </View>
          <Text style={styles.statValue}>
            {completedTodayCount}/{totalHabits}
          </Text>
          <Text style={styles.statLabel}>Today's Done</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${completionPercentage}%` }]} />
          </View>
        </View>

        {/* Current Streak Stat */}
        <View style={styles.statCard}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
            <Ionicons name="flame" size={20} color="#F59E0B" />
          </View>
          <Text style={styles.statValue}>{maxCurrentStreak}</Text>
          <Text style={styles.statLabel}>Best Active Streak</Text>
          <Text style={styles.statDetail}>days active</Text>
        </View>

        {/* Best Streak Stat */}
        <View style={styles.statCard}>
          <View style={[styles.iconContainer, { backgroundColor: 'rgba(99, 102, 241, 0.15)' }]}>
            <Ionicons name="trophy" size={20} color="#6366F1" />
          </View>
          <Text style={styles.statValue}>{maxBestStreak}</Text>
          <Text style={styles.statLabel}>All-time High</Text>
          <Text style={styles.statDetail}>days streak</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  subtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  iconContainer: {
    padding: 8,
    borderRadius: 10,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
  },
  statDetail: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 4,
  },
  progressBarBg: {
    width: '100%',
    height: 4,
    backgroundColor: '#334155',
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 2,
  },
});
