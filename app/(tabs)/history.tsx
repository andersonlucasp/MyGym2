import React, { useMemo, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';
import { WorkoutSession } from '../../types';

function formatDuration(seconds?: number): string {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h > 0) return `${h}h ${rem}m`;
  return `${m}m`;
}

function getWeekLabel(date: Date): string {
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(today.getDate() - 7);
  const twoWeeksAgo = new Date(today);
  twoWeeksAgo.setDate(today.getDate() - 14);

  if (date >= weekAgo) return 'This Week';
  if (date >= twoWeeksAgo) return 'Last Week';
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function HistoryScreen() {
  const { sessions } = useWorkout();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const totalVolume = useMemo(() => sessions.reduce((a, s) => a + s.totalVolume, 0), [sessions]);
  const avgDuration = useMemo(() => {
    const withDuration = sessions.filter(s => s.duration);
    if (!withDuration.length) return 0;
    return withDuration.reduce((a, s) => a + (s.duration ?? 0), 0) / withDuration.length;
  }, [sessions]);

  const grouped = useMemo(() => {
    const map = new Map<string, WorkoutSession[]>();
    const sorted = [...sessions].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
    for (const s of sorted) {
      const label = getWeekLabel(new Date(s.startedAt));
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(s);
    }
    return Array.from(map.entries());
  }, [sessions]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Summary Stats */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{sessions.length}</Text>
            <Text style={styles.statLabel}>Total{'\n'}Workouts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(totalVolume / 1000).toFixed(1)}t</Text>
            <Text style={styles.statLabel}>Total{'\n'}Volume</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatDuration(avgDuration)}</Text>
            <Text style={styles.statLabel}>Avg{'\n'}Duration</Text>
          </View>
        </View>

        {/* Sessions Grouped */}
        {grouped.map(([week, sArr]) => (
          <View key={week}>
            <Text style={styles.weekLabel}>{week}</Text>
            {sArr.map(session => (
              <View key={session.id} style={styles.sessionCard}>
                <View style={styles.sessionLeft}>
                  <View style={styles.sessionIconWrap}>
                    <Ionicons name="barbell" size={18} color={COLORS.primary} />
                  </View>
                  <View style={styles.sessionInfo}>
                    <Text style={styles.sessionName}>{session.workoutName}</Text>
                    <Text style={styles.sessionDate}>
                      {new Date(session.startedAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </Text>
                  </View>
                </View>
                <View style={styles.sessionRight}>
                  <View style={styles.sessionChip}>
                    <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                    <Text style={styles.sessionChipText}>{formatDuration(session.duration)}</Text>
                  </View>
                  <View style={[styles.sessionChip, { marginTop: 4 }]}>
                    <Ionicons name="fitness-outline" size={12} color={COLORS.textSecondary} />
                    <Text style={styles.sessionChipText}>{session.totalVolume}kg</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}

        {sessions.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={64} color={COLORS.border} />
            <Text style={styles.emptyTitle}>No History Yet</Text>
            <Text style={styles.emptySubtitle}>Complete a workout to see it here.</Text>
          </View>
        )}
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  scroll: { padding: 16, paddingBottom: 32 },
  statsCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 20, flexDirection: 'row', marginBottom: 24 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  statDivider: { width: 1, backgroundColor: COLORS.border },
  weekLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  sessionCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sessionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  sessionIconWrap: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  sessionInfo: { flex: 1 },
  sessionName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  sessionDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sessionRight: { alignItems: 'flex-end' },
  sessionChip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sessionChipText: { fontSize: 12, color: COLORS.textSecondary },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary },
});
