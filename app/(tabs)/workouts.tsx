import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';
import { WorkoutPlan } from '../../types';

function formatDate(iso?: string): string {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getTotalSets(plan: WorkoutPlan): number {
  return plan.exercises.reduce((a, ex) => a + ex.sets.length, 0);
}

function getMuscleGroups(plan: WorkoutPlan): string {
  const groups = [...new Set(plan.exercises.map(e => e.muscleGroup).filter(Boolean))];
  return groups.slice(0, 3).join(', ') || 'Mixed';
}

export default function WorkoutsScreen() {
  const router = useRouter();
  const { workoutPlans, deleteWorkoutPlan } = useWorkout();
  const [menuPlanId, setMenuPlanId] = useState<string | null>(null);

  const handleDelete = (id: string, name: string) => {
    setMenuPlanId(null);
    Alert.alert(
      'Delete Workout',
      `Delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteWorkoutPlan(id) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Workouts</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/workout/create')}>
          <Ionicons name="add" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {workoutPlans.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={64} color={COLORS.border} />
            <Text style={styles.emptyTitle}>No Workouts Yet</Text>
            <Text style={styles.emptySubtitle}>Create your first workout plan to get started!</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/workout/create')}>
              <Text style={styles.emptyBtnText}>Create Workout</Text>
            </TouchableOpacity>
          </View>
        ) : (
          workoutPlans.map(plan => (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planTop}>
                <View style={styles.planIcon}>
                  <Ionicons name="barbell" size={22} color={COLORS.primary} />
                </View>
                <View style={styles.planInfo}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planMeta}>{getMuscleGroups(plan)}</Text>
                </View>
                <TouchableOpacity
                  style={styles.menuBtn}
                  onPress={() => setMenuPlanId(menuPlanId === plan.id ? null : plan.id)}
                >
                  <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              {menuPlanId === plan.id && (
                <View style={styles.menu}>
                  <TouchableOpacity style={styles.menuItem} onPress={() => setMenuPlanId(null)}>
                    <Ionicons name="create-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.menuItemText}>Edit</Text>
                  </TouchableOpacity>
                  <View style={styles.menuSep} />
                  <TouchableOpacity style={styles.menuItem} onPress={() => handleDelete(plan.id, plan.name)}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                    <Text style={[styles.menuItemText, { color: COLORS.danger }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.planStats}>
                <View style={styles.planStat}>
                  <Text style={styles.planStatValue}>{plan.exercises.length}</Text>
                  <Text style={styles.planStatLabel}>Exercises</Text>
                </View>
                <View style={styles.planStat}>
                  <Text style={styles.planStatValue}>{getTotalSets(plan)}</Text>
                  <Text style={styles.planStatLabel}>Sets</Text>
                </View>
                <View style={styles.planStat}>
                  <Text style={styles.planStatValue}>{formatDate(plan.lastDoneAt)}</Text>
                  <Text style={styles.planStatLabel}>Last Done</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.startBtn}
                onPress={() => router.push(`/workout/${plan.id}/session`)}
                activeOpacity={0.8}
              >
                <Ionicons name="play" size={16} color={COLORS.text} />
                <Text style={styles.startBtnText}>Start Workout</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/workout/create')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={COLORS.text} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16, paddingBottom: 100 },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  emptySubtitle: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  emptyBtn: { marginTop: 16, backgroundColor: COLORS.primary, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 14 },
  emptyBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 16 },
  planCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 16, marginBottom: 14 },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  planIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  planMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  menuBtn: { padding: 4 },
  menu: { backgroundColor: COLORS.card2, borderRadius: 12, padding: 4, marginBottom: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  menuItemText: { fontSize: 15, fontWeight: '500', color: COLORS.text },
  menuSep: { height: 1, backgroundColor: COLORS.border },
  planStats: { flexDirection: 'row', marginBottom: 14 },
  planStat: { flex: 1, alignItems: 'center' },
  planStatValue: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  planStatLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  startBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  fab: { position: 'absolute', bottom: 24, right: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 },
});
