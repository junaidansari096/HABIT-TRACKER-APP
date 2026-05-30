import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { loadHabits, saveHabits } from './src/utils/storage';
import { Habit } from './src/types';
import { getLocalDateString, formatHeaderDate, getPast7Days, formatCreatedDate, formatMonthDay } from './src/utils/dateUtils';
import { calculateStreak } from './src/utils/streakLogic';
import HabitCard from './src/components/HabitCard';
import StatsSummary from './src/components/StatsSummary';
import { Ionicons } from '@expo/vector-icons';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(null);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [inputError, setInputError] = useState('');

  // Load habits on startup
  useEffect(() => {
    async function init() {
      const data = await loadHabits();
      setHabits(data);
    }
    init();
  }, []);

  const todayStr = getLocalDateString();

  // Reusable toggle function for any habit and date
  const handleToggleHabitDate = (habitId: string, dateStr: string) => {
    const updated = habits.map((h) => {
      if (h.id === habitId) {
        const isCompleted = h.completedDates.includes(dateStr);
        const completedDates = isCompleted
          ? h.completedDates.filter((d) => d !== dateStr)
          : [...h.completedDates, dateStr];
        return { ...h, completedDates };
      }
      return h;
    });
    setHabits(updated);
    saveHabits(updated);
  };

  // Add a new habit
  const handleAddHabit = () => {
    const name = newHabitName.trim();
    if (!name) {
      setInputError('Habit name cannot be empty');
      return;
    }
    if (habits.some((h) => h.name.toLowerCase() === name.toLowerCase())) {
      setInputError('A habit with this name already exists');
      return;
    }

    const newHabit: Habit = {
      id: Date.now().toString(),
      name,
      createdAt: new Date().toISOString(),
      completedDates: [],
    };

    const updated = [newHabit, ...habits];
    setHabits(updated);
    saveHabits(updated);

    // Reset input states
    setNewHabitName('');
    setInputError('');
    setIsAddModalVisible(false);
  };

  // Find currently selected habit
  const selectedHabit = habits.find((h) => h.id === selectedHabitId);

  // Render main screen (Habit List + Stats)
  const renderMainView = () => (
    <View style={styles.viewContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateLabel}>{formatHeaderDate()}</Text>
            <Text style={styles.mainTitle}>HabitFlow</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}
            onPress={() => {
              setInputError('');
              setIsAddModalVisible(true);
            }}
          >
            <Ionicons name="add" size={24} color="#F8FAFC" />
          </Pressable>
        </View>

        {/* Stats Summary Widget */}
        <StatsSummary habits={habits} />

        {/* Habits List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Habits</Text>
          <Text style={styles.sectionCount}>{habits.length} total</Text>
        </View>

        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="sparkles" size={40} color="#6366F1" />
            </View>
            <Text style={styles.emptyTextTitle}>No Habits Yet</Text>
            <Text style={styles.emptyTextDesc}>
              Start your self-improvement journey by adding a daily habit.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.emptyStateButton,
                pressed && styles.emptyStateButtonPressed,
              ]}
              onPress={() => setIsAddModalVisible(true)}
            >
              <Text style={styles.emptyStateButtonText}>Create First Habit</Text>
            </Pressable>
          </View>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={() => handleToggleHabitDate(habit.id, todayStr)}
              onPress={() => setSelectedHabitId(habit.id)}
            />
          ))
        )}
      </ScrollView>
    </View>
  );

  // Render History View for a specific habit
  const renderHistoryView = () => {
    if (!selectedHabit) return null;

    const { currentStreak, bestStreak } = calculateStreak(selectedHabit.completedDates);
    const past7Days = getPast7Days(selectedHabit.completedDates);

    return (
      <View style={styles.viewContainer}>
        {/* Navigation Bar */}
        <View style={styles.navBar}>
          <Pressable
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            onPress={() => setSelectedHabitId(null)}
          >
            <Ionicons name="chevron-back" size={24} color="#38BDF8" />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <Text style={styles.navTitle} numberOfLines={1}>
            Habit History
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Habit Info Header */}
          <View style={styles.detailHeader}>
            <Text style={styles.detailHabitName}>{selectedHabit.name}</Text>
            <Text style={styles.detailHabitCreated}>
              Tracking since {formatCreatedDate(selectedHabit.createdAt)}
            </Text>
          </View>

          {/* Streaks Row */}
          <View style={styles.streakDashboard}>
            <View style={styles.streakPanel}>
              <Ionicons name="flame" size={32} color="#F59E0B" />
              <Text style={styles.streakPanelVal}>{currentStreak}</Text>
              <Text style={styles.streakPanelLabel}>Current Streak</Text>
            </View>

            <View style={styles.streakPanel}>
              <Ionicons name="trophy" size={32} color="#6366F1" />
              <Text style={styles.streakPanelVal}>{bestStreak}</Text>
              <Text style={styles.streakPanelLabel}>Best Streak</Text>
            </View>
          </View>

          {/* Interactive Weekly Timeline */}
          <Text style={styles.historySectionTitle}>Last 7 Days Tracker</Text>
          <Text style={styles.historySectionSubtitle}>
            Tap a day to toggle its completed status retrospectively.
          </Text>

          <View style={styles.timelineContainer}>
            {past7Days.map((day, idx) => {
              // Format a nice human readable text for each day
              let relativeLabel = '';
              if (day.isToday) {
                relativeLabel = 'Today';
              } else if (idx === past7Days.length - 2) {
                relativeLabel = 'Yesterday';
              } else {
                // Formatting custom sub-date
                relativeLabel = formatMonthDay(day.dateStr);
              }

              return (
                <Pressable
                  key={day.dateStr}
                  style={({ pressed }) => [
                    styles.timelineRow,
                    pressed && styles.timelineRowPressed,
                  ]}
                  onPress={() => handleToggleHabitDate(selectedHabit.id, day.dateStr)}
                >
                  <View style={styles.timelineLeft}>
                    <Text style={styles.timelineDayName}>{day.dayName}</Text>
                    <Text style={styles.timelineDateStr}>{relativeLabel}</Text>
                  </View>

                  <View style={styles.timelineCenter}>
                    <View
                      style={[
                        styles.timelineConnector,
                        idx === 0 && { top: '50%' },
                        idx === past7Days.length - 1 && { bottom: '50%' },
                      ]}
                    />
                    <View
                      style={[
                        styles.timelineIndicator,
                        day.isCompleted ? styles.timelineIndicatorDone : styles.timelineIndicatorMissed,
                        day.isToday && styles.timelineIndicatorToday,
                      ]}
                    >
                      <Ionicons
                        name={day.isCompleted ? 'checkmark' : 'close'}
                        size={12}
                        color={day.isCompleted ? '#0F172A' : '#64748B'}
                      />
                    </View>
                  </View>

                  <View style={styles.timelineRight}>
                    <Text
                      style={[
                        styles.timelineStatusText,
                        day.isCompleted ? styles.timelineStatusDone : styles.timelineStatusMissed,
                      ]}
                    >
                      {day.isCompleted ? 'Completed' : 'Missed'}
                    </Text>
                    <Text style={styles.timelineActionTip}>Tap to toggle</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      {selectedHabitId ? renderHistoryView() : renderMainView()}

      {/* Add Habit Modal Sheet */}
      <Modal
        visible={isAddModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <Pressable
            style={styles.modalDismissArea}
            onPress={() => setIsAddModalVisible(false)}
          />
          <View style={styles.modalContent}>
            {/* Handle bar */}
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>New Habit</Text>
            <Text style={styles.modalDesc}>
              Define a habit you'd like to perform daily (e.g. Drink water, Code, Stretch).
            </Text>

            <TextInput
              style={[styles.input, inputError ? styles.inputErrorBorder : null]}
              placeholder="e.g. Read for 15 minutes"
              placeholderTextColor="#64748B"
              value={newHabitName}
              onChangeText={(text) => {
                setNewHabitName(text);
                setInputError('');
              }}
              autoFocus
              maxLength={40}
            />

            {inputError ? <Text style={styles.errorText}>{inputError}</Text> : null}

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setNewHabitName('');
                  setInputError('');
                  setIsAddModalVisible(false);
                }}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleAddHabit}
              >
                <Text style={styles.modalButtonConfirmText}>Create</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  viewContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: Platform.OS === 'android' ? 10 : 0,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonPressed: {
    transform: [{ scale: 0.95 }],
    backgroundColor: '#4F46E5',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  sectionCount: {
    fontSize: 12,
    color: '#64748B',
  },
  emptyState: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 20,
  },
  emptyIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTextTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  emptyTextDesc: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyStateButton: {
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  emptyStateButtonPressed: {
    backgroundColor: '#4F46E5',
    transform: [{ scale: 0.98 }],
  },
  emptyStateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },

  // Navbar History View
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingRight: 10,
    width: 60,
  },
  backButtonPressed: {
    opacity: 0.7,
  },
  backButtonText: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '600',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },

  // Detail View Header
  detailHeader: {
    marginBottom: 24,
  },
  detailHabitName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  detailHabitCreated: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
  },

  // Streak dashboard card styles
  streakDashboard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 28,
  },
  streakPanel: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  streakPanelVal: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 8,
    marginBottom: 4,
  },
  streakPanelLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },

  // History timeline styles
  historySectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  historySectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
  },
  timelineContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 8,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  timelineRowPressed: {
    backgroundColor: '#243249',
  },
  timelineLeft: {
    width: 80,
  },
  timelineDayName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  timelineDateStr: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  timelineCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    alignSelf: 'stretch',
  },
  timelineConnector: {
    position: 'absolute',
    width: 2,
    top: 0,
    bottom: 0,
    backgroundColor: '#334155',
  },
  timelineIndicator: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineIndicatorDone: {
    backgroundColor: '#10B981',
  },
  timelineIndicatorMissed: {
    backgroundColor: '#334155',
  },
  timelineIndicatorToday: {
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  timelineRight: {
    flex: 1,
    marginLeft: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineStatusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  timelineStatusDone: {
    color: '#10B981',
  },
  timelineStatusMissed: {
    color: '#64748B',
  },
  timelineActionTip: {
    fontSize: 10,
    color: '#475569',
    fontWeight: '500',
  },

  // Modal Dialog Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
  },
  modalDismissArea: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    borderBottomWidth: 0,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#334155',
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 14,
    color: '#F8FAFC',
    fontSize: 15,
    marginBottom: 12,
  },
  inputErrorBorder: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    marginLeft: 4,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalButtonCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  modalButtonConfirm: {
    backgroundColor: '#6366F1',
  },
  modalButtonConfirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },
});
