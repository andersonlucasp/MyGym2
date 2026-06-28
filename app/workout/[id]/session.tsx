import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../../constants/colors';
import { useWorkout } from '../../../contexts/WorkoutContext';
import RestTimer from '../../../components/RestTimer';

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function WorkoutSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    workoutPlans, activeSession, startSession,
    completeSet, updateSetValue, addSetToExercise, setCurrentExercise, finishSession, cancelSession,
  } = useWorkout();

  const [elapsed, setElapsed] = useState(0);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start session when screen mounts
  useEffect(() => {
    if (!activeSession) {
      const plan = workoutPlans.find(p => p.id === id);
      if (plan) {
        startSession(plan);
      } else {
        Alert.alert('Error', 'Workout not found.', [{ text: 'OK', onPress: () => router.back() }]);
      }
    }
  }, []);

  // Timer
  useEffect(() => {
    intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const handleFinish = useCallback(() => {
    Alert.alert(
      'Finish Workout',
      'Save and finish this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          style: 'default',
          onPress: async () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
            const session = await finishSession(elapsed);
            router.replace({ pathname: '/workout/summary', params: { sessionId: session.id } });
          },
        },
      ]
    );
  }, [elapsed, finishSession, router]);

  const handleCancel = useCallback(() => {
    Alert.alert('Cancel Workout', 'Exit without saving?', [
      { text: 'Keep Going', style: 'cancel' },
      {
        text: 'Exit', style: 'destructive', onPress: () => {
          if (intervalRef.current) clearInterval(intervalRef.current);
          cancelSession();
          router.back();
        },
      },
    ]);
  }, [cancelSession, router]);

  const handleCompleteSet = useCallback((exIdx: number, setIdx: number) => {
    completeSet(exIdx, setIdx);
    setShowRestTimer(true);
  }, [completeSet]);

  if (!activeSession) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading workout...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { exercises, currentExerciseIndex } = activeSession;
  const currentExercise = exercises[currentExerciseIndex];
  const totalCompleted = exercises.reduce((a, ex) => a + ex.sets.filter(s => s.completed).length, 0);
  const totalSets = exercises.reduce((a, ex) => a + ex.sets.length, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.workoutName}>{activeSession.plan.name}</Text>
          <Text style={styles.timer}>{formatTime(elapsed)}</Text>
        </View>
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
          <Text style={styles.finishBtnText}>Finish</Text>
        </TouchableOpacity>
      </View>

      {/* Progress bar */}
      <View style={styles.progressWrap}>
        <View style={[styles.progressFill, { width: `${(totalCompleted / totalSets) * 100}%` as any }]} />
      </View>
      <Text style={styles.progressText}>{totalCompleted}/{totalSets} sets</Text>

      {/* Exercise tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.exTabs} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
        {exercises.map((ex, i) => {
          const allDone = ex.sets.every(s => s.completed);
          return (
            <TouchableOpacity
              key={ex.id}
              style={[styles.exTab, i === currentExerciseIndex && styles.exTabActive, allDone && styles.exTabDone]}
              onPress={() => setCurrentExercise(i)}
            >
              {allDone && <Ionicons name="checkmark" size={12} color={COLORS.text} />}
              <Text style={[styles.exTabText, i === currentExerciseIndex && styles.exTabTextActive]} numberOfLines={1}>
                {ex.name || `Ex ${i + 1}`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Current exercise info */}
        <View style={styles.exInfoCard}>
          <Text style={styles.exName}>{currentExercise.name}</Text>
          <View style={styles.exMeta}>
            <View style={styles.exChip}>
              <Text style={styles.exChipText}>{currentExercise.muscleGroup}</Text>
            </View>
            <View style={[styles.exChip, currentExercise.type === 'cardio' && { backgroundColor: '#FF6B3520' }]}>
              <Text style={[styles.exChipText, currentExercise.type === 'cardio' && { color: COLORS.accent }]}>
                {currentExercise.type}
              </Text>
            </View>
          </View>
        </View>

        {/* Sets table */}
        <View style={styles.setsCard}>
          <View style={styles.setsTableHeader}>
            <Text style={[styles.setsHeaderText, { flex: 0.5 }]}>Set</Text>
            <Text style={styles.setsHeaderText}>Weight (kg)</Text>
            <Text style={styles.setsHeaderText}>Reps</Text>
            <Text style={[styles.setsHeaderText, { flex: 0.7 }]}>Done</Text>
          </View>

          {currentExercise.sets.map((set, setIdx) => (
            <View key={set.id} style={[styles.setRow, set.completed && styles.setRowCompleted]}>
              <Text style={[styles.setNum, { flex: 0.5 }]}>{setIdx + 1}</Text>
              <TextInput
                style={styles.setInput}
                keyboardType="decimal-pad"
                value={set.weight > 0 ? String(set.weight) : ''}
                placeholder="0"
                placeholderTextColor={COLORS.textSecondary}
                onChangeText={v => updateSetValue(currentExerciseIndex, setIdx, 'weight', parseFloat(v) || 0)}
                editable={!set.completed}
              />
              <TextInput
                style={styles.setInput}
                keyboardType="number-pad"
                value={String(set.reps)}
                placeholder="10"
                placeholderTextColor={COLORS.textSecondary}
                onChangeText={v => updateSetValue(currentExerciseIndex, setIdx, 'reps', parseInt(v, 10) || 0)}
                editable={!set.completed}
              />
              <TouchableOpacity
                style={[styles.checkBtn, { flex: 0.7 }, set.completed && styles.checkBtnDone]}
                onPress={() => handleCompleteSet(currentExerciseIndex, setIdx)}
              >
                <Ionicons name={set.completed ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={set.completed ? COLORS.success : COLORS.border} />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity style={styles.addSetBtn} onPress={() => addSetToExercise(currentExerciseIndex)}>
            <Ionicons name="add" size={16} color={COLORS.primary} />
            <Text style={styles.addSetBtnText}>Add Set</Text>
          </TouchableOpacity>
        </View>

        {/* Navigation */}
        <View style={styles.navRow}>
          <TouchableOpacity
            style={[styles.navBtn, currentExerciseIndex === 0 && styles.navBtnDisabled]}
            onPress={() => setCurrentExercise(currentExerciseIndex - 1)}
            disabled={currentExerciseIndex === 0}
          >
            <Ionicons name="chevron-back" size={20} color={currentExerciseIndex === 0 ? COLORS.border : COLORS.text} />
            <Text style={[styles.navBtnText, currentExerciseIndex === 0 && { color: COLORS.border }]}>Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navBtn, styles.navBtnNext, currentExerciseIndex === exercises.length - 1 && styles.navBtnDisabled]}
            onPress={() => setCurrentExercise(currentExerciseIndex + 1)}
            disabled={currentExerciseIndex === exercises.length - 1}
          >
            <Text style={[styles.navBtnText, currentExerciseIndex === exercises.length - 1 && { color: COLORS.border }]}>Next</Text>
            <Ionicons name="chevron-forward" size={20} color={currentExerciseIndex === exercises.length - 1 ? COLORS.border : COLORS.text} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.finishWorkoutBtn} onPress={handleFinish}>
          <Ionicons name="flag" size={18} color={COLORS.text} />
          <Text style={styles.finishWorkoutBtnText}>Finish Workout</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>

      <RestTimer
        visible={showRestTimer}
        duration={60}
        onComplete={() => setShowRestTimer(false)}
        onSkip={() => setShowRestTimer(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.textSecondary, fontSize: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  iconBtn: { padding: 4 },
  headerCenter: { alignItems: 'center' },
  workoutName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  timer: { fontSize: 13, color: COLORS.primary, fontVariant: ['tabular-nums'], marginTop: 2 },
  finishBtn: { backgroundColor: COLORS.success, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  finishBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  progressWrap: { height: 4, backgroundColor: COLORS.border, marginHorizontal: 16 },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 2 },
  progressText: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4, marginBottom: 4 },
  exTabs: { maxHeight: 48, marginBottom: 4 },
  exTab: { backgroundColor: COLORS.card, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: 120 },
  exTabActive: { backgroundColor: COLORS.primary },
  exTabDone: { backgroundColor: COLORS.success + '40' },
  exTabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  exTabTextActive: { color: COLORS.text },
  scroll: { padding: 16, paddingBottom: 32 },
  exInfoCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 14 },
  exName: { fontSize: 22, fontWeight: '700', color: COLORS.text, marginBottom: 10 },
  exMeta: { flexDirection: 'row', gap: 8 },
  exChip: { backgroundColor: COLORS.primary + '20', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  exChipText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  setsCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 16 },
  setsTableHeader: { flexDirection: 'row', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border, marginBottom: 4 },
  setsHeaderText: { flex: 1, fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderRadius: 8, marginBottom: 4 },
  setRowCompleted: { backgroundColor: COLORS.success + '10' },
  setNum: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textSecondary, textAlign: 'center' },
  setInput: { flex: 1, backgroundColor: COLORS.card2, borderRadius: 8, padding: 8, fontSize: 14, color: COLORS.text, textAlign: 'center', marginHorizontal: 4 },
  checkBtn: { flex: 0.7, alignItems: 'center' },
  checkBtnDone: {},
  addSetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10, paddingVertical: 10, backgroundColor: COLORS.card2, borderRadius: 10 },
  addSetBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  navRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  navBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.card, borderRadius: 14, paddingVertical: 12 },
  navBtnNext: { backgroundColor: COLORS.card },
  navBtnDisabled: { opacity: 0.4 },
  navBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  finishWorkoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.accent, borderRadius: 16, paddingVertical: 16 },
  finishWorkoutBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.text },
});
