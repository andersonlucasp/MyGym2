import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';

function formatDuration(seconds?: number): string {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h > 0) return `${h}h ${rem}m`;
  return `${m}m`;
}

export default function WorkoutSummaryScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const { sessions } = useWorkout();

  const session = useMemo(() => sessions.find(s => s.id === sessionId), [sessions, sessionId]);

  if (!session) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.errorText}>Session not found.</Text>
          <TouchableOpacity style={styles.btn} onPress={() => router.replace('/(tabs)/history')}>
            <Text style={styles.btnText}>Go to History</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const completedSets = session.exercises.reduce((a, ex) => a + ex.sets.filter(s => s.completed).length, 0);
  const totalSets = session.exercises.reduce((a, ex) => a + ex.sets.length, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Celebration Header */}
        <View style={styles.celebration}>
          <Text style={styles.celebrationEmoji}>🎉</Text>
          <Text style={styles.celebrationTitle}>Workout Complete!</Text>
          <Text style={styles.celebrationSub}>Great work! Here's your summary.</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={22} color={COLORS.primary} />
            <Text style={styles.statValue}>{formatDuration(session.duration)}</Text>
            <Text style={styles.statLabel}>Duration</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="barbell-outline" size={22} color={COLORS.accent} />
            <Text style={styles.statValue}>{session.totalVolume}kg</Text>
            <Text style={styles.statLabel}>Volume</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="fitness-outline" size={22} color={COLORS.success} />
            <Text style={styles.statValue}>{session.exercises.length}</Text>
            <Text style={styles.statLabel}>Exercises</Text>
          </View>
        </View>

        {/* Sets progress */}
        <View style={styles.setsCard}>
          <View style={styles.setsRow}>
            <Text style={styles.setsLabel}>Sets Completed</Text>
            <Text style={styles.setsValue}>{completedSets}/{totalSets}</Text>
          </View>
          <View style={styles.setsBar}>
            <View style={[styles.setsBarFill, { width: `${(completedSets / (totalSets || 1)) * 100}%` as any }]} />
          </View>
        </View>

        {/* Exercise Breakdown */}
        <Text style={styles.sectionTitle}>Exercise Breakdown</Text>
        {session.exercises.map(ex => {
          const doneCount = ex.sets.filter(s => s.completed).length;
          const vol = ex.sets.filter(s => s.completed).reduce((a, s) => a + s.weight * s.reps, 0);
          return (
            <View key={ex.id} style={styles.exCard}>
              <View style={styles.exCardTop}>
                <View style={styles.exIconWrap}>
                  <Ionicons name="barbell" size={18} color={COLORS.primary} />
                </View>
                <View style={styles.exInfo}>
                  <Text style={styles.exName}>{ex.name}</Text>
                  <Text style={styles.exMeta}>{ex.muscleGroup}</Text>
                </View>
                <View style={styles.exStats}>
                  <Text style={styles.exSetsText}>{doneCount}/{ex.sets.length} sets</Text>
                  {vol > 0 && <Text style={styles.exVolText}>{vol}kg</Text>}
                </View>
              </View>
              {/* Best set */}
              {ex.sets.filter(s => s.completed).length > 0 && (
                <View style={styles.bestSet}>
                  {(() => {
                    const best = ex.sets.filter(s => s.completed).reduce((a, b) => a.weight * a.reps >= b.weight * b.reps ? a : b);
                    return (
                      <Text style={styles.bestSetText}>
                        Best: {best.weight > 0 ? `${best.weight}kg × ` : ''}{best.reps} reps
                      </Text>
                    );
                  })()}
                </View>
              )}
            </View>
          );
        })}

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => router.replace('/(tabs)/history')}
          activeOpacity={0.8}
        >
          <Ionicons name="checkmark-circle" size={20} color={COLORS.text} />
          <Text style={styles.saveBtnText}>Save & Go to History</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  errorText: { color: COLORS.textSecondary, fontSize: 16 },
  scroll: { padding: 16, paddingBottom: 40 },
  celebration: { alignItems: 'center', paddingVertical: 32 },
  celebrationEmoji: { fontSize: 64, marginBottom: 12 },
  celebrationTitle: { fontSize: 28, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  celebrationSub: { fontSize: 15, color: COLORS.textSecondary },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: { flex: 1, backgroundColor: COLORS.card, borderRadius: 16, padding: 14, alignItems: 'center', gap: 8 },
  statValue: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  statLabel: { fontSize: 11, color: COLORS.textSecondary },
  setsCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 20 },
  setsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  setsLabel: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  setsValue: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  setsBar: { height: 8, backgroundColor: COLORS.card2, borderRadius: 4, overflow: 'hidden' },
  setsBarFill: { height: '100%', backgroundColor: COLORS.success, borderRadius: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  exCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8 },
  exCardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  exIconWrap: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  exInfo: { flex: 1 },
  exName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  exMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  exStats: { alignItems: 'flex-end' },
  exSetsText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  exVolText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  bestSet: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.border },
  bestSetText: { fontSize: 12, color: COLORS.textSecondary },
  btn: { backgroundColor: COLORS.primary, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 12 },
  btnText: { color: COLORS.text, fontWeight: '700' },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24, marginBottom: 12 },
  saveBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 16 },
  homeBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  homeBtnText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: 15 },
});
