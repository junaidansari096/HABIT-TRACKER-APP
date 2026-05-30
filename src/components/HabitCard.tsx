import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Habit } from '../types';
import { calculateStreak } from '../utils/streakLogic';
import { getLocalDateString, getPast7Days } from '../utils/dateUtils';
import { Ionicons } from '@expo/vector-icons';

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onPress: () => void;
}

export default function HabitCard({ habit, onToggle, onPress }: HabitCardProps) {
  const todayStr = getLocalDateString();
  const isCompletedToday = habit.completedDates.includes(todayStr);
  const { currentStreak } = calculateStreak(habit.completedDates);
  const past7Days = getPast7Days(habit.completedDates);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.mainRow}>
        {/* Toggle Button */}
        <Pressable
          style={({ pressed }) => [
            styles.checkbox,
            isCompletedToday ? styles.checkboxChecked : styles.checkboxUnchecked,
            pressed && styles.checkboxPressed,
          ]}
          onPress={onToggle}
        >
          {isCompletedToday ? (
            <Ionicons name="checkmark" size={16} color="#0F172A" />
          ) : (
            <View style={styles.checkboxInner} />
          )}
        </Pressable>

        {/* Habit Details */}
        <View style={styles.textContainer}>
          <Text
            style={[
              styles.habitName,
              isCompletedToday && styles.habitNameCompleted,
            ]}
            numberOfLines={1}
          >
            {habit.name}
          </Text>
          
          <View style={styles.streakRow}>
            <Ionicons
              name="flame"
              size={14}
              color={currentStreak > 0 ? '#F59E0B' : '#64748B'}
            />
            <Text
              style={[
                styles.streakText,
                currentStreak > 0 ? styles.streakActive : styles.streakInactive,
              ]}
            >
              {currentStreak} {currentStreak === 1 ? 'day' : 'days'} streak
            </Text>
          </View>
        </View>

        {/* Action Indicator */}
        <Ionicons name="chevron-forward" size={18} color="#475569" style={styles.chevron} />
      </View>

      {/* Mini 7-Day History Track */}
      <View style={styles.historyTrack}>
        <Text style={styles.historyLabel}>Last 7 Days:</Text>
        <View style={styles.dotsRow}>
          {past7Days.map((day) => (
            <View key={day.dateStr} style={styles.dotContainer}>
              <Text style={[styles.dotLabel, day.isToday && styles.dotLabelToday]}>
                {day.dayName[0]}
              </Text>
              <View
                style={[
                  styles.dot,
                  day.isCompleted ? styles.dotCompleted : styles.dotPending,
                  day.isToday && !day.isCompleted && styles.dotTodayPending,
                ]}
              />
            </View>
          ))}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardPressed: {
    borderColor: '#475569',
    backgroundColor: '#243249',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  checkboxUnchecked: {
    borderColor: '#475569',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },
  checkboxInner: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: 'transparent',
  },
  checkboxPressed: {
    transform: [{ scale: 0.92 }],
    opacity: 0.85,
  },
  textContainer: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  habitName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  habitNameCompleted: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  streakActive: {
    color: '#F59E0B',
  },
  streakInactive: {
    color: '#64748B',
  },
  chevron: {
    marginLeft: 4,
  },
  historyTrack: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dotContainer: {
    alignItems: 'center',
  },
  dotLabel: {
    fontSize: 9,
    color: '#64748B',
    marginBottom: 3,
    fontWeight: '600',
  },
  dotLabelToday: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotCompleted: {
    backgroundColor: '#10B981',
  },
  dotPending: {
    backgroundColor: '#334155',
  },
  dotTodayPending: {
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    backgroundColor: '#1E293B',
  },
});