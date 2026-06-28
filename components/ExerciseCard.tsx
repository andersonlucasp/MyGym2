import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { Exercise } from '../types';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  onCompleteSet?: (setIndex: number) => void;
  isActive?: boolean;
}

export default function ExerciseCard({ exercise, index, onCompleteSet, isActive }: ExerciseCardProps) {
  const completedCount = exercise.sets.filter(s => s.completed).length;

  return (
    <View style={[styles.card, isActive && styles.cardActive]}>
      <View style={styles.header}>
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{index + 1}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{exercise.name}</Text>
          <Text style={styles.meta}>{exercise.muscleGroup} • {exercise.type}</Text>
        </View>
        <Text style={styles.progress}>{completedCount}/{exercise.sets.length}</Text>
      </View>

      {exercise.sets.map((set, si) => (
        <View key={set.id} style={[styles.setRow, set.completed && styles.setRowDone]}>
          <Text style={styles.setNum}>{si + 1}</Text>
          <Text style={styles.setValue}>{set.weight > 0 ? `${set.weight}kg` : 'BW'}</Text>
          <Text style={styles.setValue}>× {set.reps}</Text>
          {onCompleteSet && (
            <TouchableOpacity onPress={() => onCompleteSet(si)} style={styles.checkBtn}>
              <Ionicons
                name={set.completed ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={set.completed ? COLORS.success : COLORS.border}
              />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  cardActive: { borderColor: COLORS.primary },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  indexBadge: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  indexText: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  meta: { fontSize: 11, color: COLORS.textSecondary },
  progress: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  setRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 4, borderRadius: 6 },
  setRowDone: { backgroundColor: COLORS.success + '15' },
  setNum: { width: 28, fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  setValue: { flex: 1, fontSize: 14, color: COLORS.text, textAlign: 'center' },
  checkBtn: { paddingHorizontal: 8 },
});
