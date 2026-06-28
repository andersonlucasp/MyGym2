import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { WorkoutPlan } from '../types';

interface WorkoutCardProps {
  plan: WorkoutPlan;
  onStart: () => void;
  onPress?: () => void;
}

export default function WorkoutCard({ plan, onStart, onPress }: WorkoutCardProps) {
  const muscleGroups = [...new Set(plan.exercises.map(e => e.muscleGroup).filter(Boolean))];
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.cardLeft}>
        <View style={styles.icon}>
          <Ionicons name="barbell" size={20} color={COLORS.primary} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{plan.name}</Text>
          <Text style={styles.meta}>
            {plan.exercises.length} exercises
            {plan.lastDoneAt
              ? ` • ${new Date(plan.lastDoneAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
              : ''}
          </Text>
          {muscleGroups.length > 0 && (
            <Text style={styles.muscles}>{muscleGroups.slice(0, 3).join(', ')}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity style={styles.startBtn} onPress={onStart} activeOpacity={0.8}>
        <Ionicons name="play" size={14} color={COLORS.text} />
        <Text style={styles.startBtnText}>Start</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  icon: { width: 42, height: 42, borderRadius: 12, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  muscles: { fontSize: 11, color: COLORS.primary, marginTop: 2 },
  startBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  startBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
});
