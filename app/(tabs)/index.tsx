import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';
import { MOTIVATIONAL_QUOTES } from '../../constants/mockData';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(): string {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  return `${m}m`;
}

export default function HomeScreen() {
  const router = useRouter();
  const { sessions, workoutPlans } = useWorkout();
  const quote = useMemo(() => MOTIVATIONAL_QUOTES[new Date().getDay() % MOTIVATIONAL_QUOTES.length], []);

  const recentSessions = sessions.slice(0, 3);
  const totalThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    return sessions.filter(s => new Date(s.startedAt).getTime() > weekAgo).length;
  }, [sessions]);

  const totalVolumeThisWeek = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    return sessions
      .filter(s => new Date(s.startedAt).getTime() > weekAgo)
      .reduce((a, s) => a + s.totalVolume, 0);
  }, [sessions]);

  const weekDays = useMemo(() => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    return DAYS.map((d, i) => {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      const hasWorkout = sessions.some(s => {
        const sd = new Date(s.startedAt);
        return sd.toDateString() === day.toDateString();
      });
      return { label: d, date: day, hasWorkout, isToday: day.toDateString() === today.toDateString() };
    });
  }, [sessions]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, Athlete! 💪</Text>
            <Text style={styles.date}>{formatDate()}</Text>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>A</Text>
          </View>
        </View>

        {/* Today's Activity */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Today's Activity</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalThisWeek}</Text>
              <Text style={styles.statLabel}>Workouts{'\n'}This Week</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{(totalVolumeThisWeek / 1000).toFixed(1)}t</Text>
              <Text style={styles.statLabel}>Volume{'\n'}This Week</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{sessions.length}</Text>
              <Text style={styles.statLabel}>Total{'\n'}Workouts</Text>
            </View>
          </View>
        </View>

        {/* Weekly Overview */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Overview</Text>
          <View style={styles.weekRow}>
            {weekDays.map((day, i) => (
              <View key={i} style={styles.dayColumn}>
                <Text style={[styles.dayLabel, day.isToday && styles.dayLabelActive]}>{day.label}</Text>
                <View style={[
                  styles.dayDot,
                  day.hasWorkout && styles.dayDotFilled,
                  day.isToday && styles.dayDotToday,
                ]} />
              </View>
            ))}
          </View>
        </View>

        {/* Quick Start */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <TouchableOpacity onPress={() => router.push('/workout/create')}>
            <Text style={styles.seeAll}>New +</Text>
          </TouchableOpacity>
        </View>
        {workoutPlans.slice(0, 3).map(plan => (
          <TouchableOpacity
            key={plan.id}
            style={styles.workoutCard}
            onPress={() => router.push(`/workout/${plan.id}/session`)}
            activeOpacity={0.7}
          >
            <View style={styles.workoutCardLeft}>
              <View style={styles.workoutIcon}>
                <Ionicons name="barbell" size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.workoutName}>{plan.name}</Text>
                <Text style={styles.workoutMeta}>
                  {plan.exercises.length} exercises
                  {plan.lastDoneAt
                    ? ` • Last: ${new Date(plan.lastDoneAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                    : ''}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => router.push(`/workout/${plan.id}/session`)}
            >
              <Text style={styles.startBtnText}>Start</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {/* Recent Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        {recentSessions.map(session => (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.sessionLeft}>
              <Text style={styles.sessionName}>{session.workoutName}</Text>
              <Text style={styles.sessionMeta}>
                {new Date(session.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                {session.duration ? ` • ${formatDuration(session.duration)}` : ''}
                {` • ${session.totalVolume}kg`}
              </Text>
            </View>
            <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
          </View>
        ))}

        {/* Motivational Quote */}
        <View style={styles.quoteCard}>
          <Ionicons name="flame" size={20} color={COLORS.accent} />
          <Text style={styles.quote}>"{quote}"</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  date: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: COLORS.text, marginBottom: 14 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 24, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  divider: { width: 1, height: 40, backgroundColor: COLORS.border },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayColumn: { alignItems: 'center', gap: 8 },
  dayLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
  dayLabelActive: { color: COLORS.primary, fontWeight: '700' },
  dayDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.border },
  dayDotFilled: { backgroundColor: COLORS.primary },
  dayDotToday: { borderWidth: 2, borderColor: COLORS.primary },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  seeAll: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  workoutCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  workoutCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  workoutIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  workoutName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  workoutMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  startBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
  sessionCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sessionLeft: { flex: 1 },
  sessionName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  sessionMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  quoteCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginTop: 8, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  quote: { fontSize: 14, color: COLORS.textSecondary, fontStyle: 'italic', flex: 1, lineHeight: 20 },
});
