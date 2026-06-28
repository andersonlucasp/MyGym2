import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';
import { Exercise, ExerciseSet, WorkoutPlan } from '../../types';

const MUSCLE_GROUPS = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Core', 'Full Body'];

function makeSet(): ExerciseSet {
  return { id: `s-${Date.now()}-${Math.random()}`, reps: 10, weight: 0, completed: false };
}

function makeExercise(): Exercise {
  return {
    id: `ex-${Date.now()}-${Math.random()}`,
    name: '',
    type: 'strength',
    muscleGroup: 'Chest',
    sets: [makeSet(), makeSet(), makeSet()],
  };
}

export default function CreateWorkoutScreen() {
  const router = useRouter();
  const { addWorkoutPlan } = useWorkout();
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([makeExercise()]);
  const [saving, setSaving] = useState(false);

  const updateExercise = (index: number, field: keyof Exercise, value: string) => {
    setExercises(prev => prev.map((ex, i) => i === index ? { ...ex, [field]: value } : ex));
  };

  const updateSet = (exIdx: number, setIdx: number, field: 'reps' | 'weight', value: string) => {
    const n = parseFloat(value) || 0;
    setExercises(prev => prev.map((ex, i) => {
      if (i !== exIdx) return ex;
      return { ...ex, sets: ex.sets.map((s, si) => si === setIdx ? { ...s, [field]: n } : s) };
    }));
  };

  const addSet = (exIdx: number) => {
    setExercises(prev => prev.map((ex, i) => {
      if (i !== exIdx) return ex;
      return { ...ex, sets: [...ex.sets, makeSet()] };
    }));
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    setExercises(prev => prev.map((ex, i) => {
      if (i !== exIdx) return ex;
      if (ex.sets.length <= 1) return ex;
      return { ...ex, sets: ex.sets.filter((_, si) => si !== setIdx) };
    }));
  };

  const removeExercise = (index: number) => {
    if (exercises.length <= 1) return;
    setExercises(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!workoutName.trim()) {
      Alert.alert('Name Required', 'Please enter a workout name.');
      return;
    }
    const incomplete = exercises.find(ex => !ex.name.trim());
    if (incomplete) {
      Alert.alert('Exercise Name Required', 'Please name all exercises.');
      return;
    }
    setSaving(true);
    const plan: WorkoutPlan = {
      id: `plan-${Date.now()}`,
      name: workoutName.trim(),
      exercises,
      createdAt: new Date().toISOString(),
    };
    await addWorkoutPlan(plan);
    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Workout</Text>
        <TouchableOpacity style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Workout Name</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="e.g. Push Day, Leg Day..."
          placeholderTextColor={COLORS.textSecondary}
          value={workoutName}
          onChangeText={setWorkoutName}
        />

        <Text style={[styles.label, { marginTop: 20 }]}>Exercises</Text>

        {exercises.map((ex, exIdx) => (
          <View key={ex.id} style={styles.exerciseCard}>
            <View style={styles.exHeader}>
              <Text style={styles.exNumber}>Exercise {exIdx + 1}</Text>
              {exercises.length > 1 && (
                <TouchableOpacity onPress={() => removeExercise(exIdx)}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              style={styles.exInput}
              placeholder="Exercise name"
              placeholderTextColor={COLORS.textSecondary}
              value={ex.name}
              onChangeText={v => updateExercise(exIdx, 'name', v)}
            />

            {/* Type toggle */}
            <View style={styles.typeRow}>
              <TouchableOpacity
                style={[styles.typeBtn, ex.type === 'strength' && styles.typeBtnActive]}
                onPress={() => updateExercise(exIdx, 'type', 'strength')}
              >
                <Text style={[styles.typeBtnText, ex.type === 'strength' && styles.typeBtnTextActive]}>Strength</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, ex.type === 'cardio' && styles.typeBtnActive]}
                onPress={() => updateExercise(exIdx, 'type', 'cardio')}
              >
                <Text style={[styles.typeBtnText, ex.type === 'cardio' && styles.typeBtnTextActive]}>Cardio</Text>
              </TouchableOpacity>
            </View>

            {/* Muscle group */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.muscleScroll}>
              {MUSCLE_GROUPS.map(mg => (
                <TouchableOpacity
                  key={mg}
                  style={[styles.muscleChip, ex.muscleGroup === mg && styles.muscleChipActive]}
                  onPress={() => updateExercise(exIdx, 'muscleGroup', mg)}
                >
                  <Text style={[styles.muscleChipText, ex.muscleGroup === mg && styles.muscleChipTextActive]}>{mg}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Sets */}
            <View style={styles.setsHeader}>
              <Text style={styles.setsHeaderText}>Set</Text>
              <Text style={styles.setsHeaderText}>Weight (kg)</Text>
              <Text style={styles.setsHeaderText}>Reps</Text>
              <Text style={styles.setsHeaderText}> </Text>
            </View>
            {ex.sets.map((set, setIdx) => (
              <View key={set.id} style={styles.setRow}>
                <Text style={styles.setNum}>{setIdx + 1}</Text>
                <TextInput
                  style={styles.setInput}
                  keyboardType="decimal-pad"
                  value={set.weight > 0 ? String(set.weight) : ''}
                  placeholder="0"
                  placeholderTextColor={COLORS.textSecondary}
                  onChangeText={v => updateSet(exIdx, setIdx, 'weight', v)}
                />
                <TextInput
                  style={styles.setInput}
                  keyboardType="number-pad"
                  value={String(set.reps)}
                  placeholder="10"
                  placeholderTextColor={COLORS.textSecondary}
                  onChangeText={v => updateSet(exIdx, setIdx, 'reps', v)}
                />
                <TouchableOpacity onPress={() => removeSet(exIdx, setIdx)}>
                  <Ionicons name="remove-circle-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={styles.addSetBtn} onPress={() => addSet(exIdx)}>
              <Ionicons name="add" size={16} color={COLORS.primary} />
              <Text style={styles.addSetBtnText}>Add Set</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.addExBtn} onPress={() => setExercises(prev => [...prev, makeExercise()])}>
          <Ionicons name="add-circle" size={22} color={COLORS.primary} />
          <Text style={styles.addExBtnText}>Add Exercise</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  iconBtn: { padding: 4 },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  saveBtn: { backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  scroll: { padding: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  nameInput: { backgroundColor: COLORS.card, borderRadius: 12, padding: 14, fontSize: 16, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border },
  exerciseCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 14 },
  exHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  exNumber: { fontSize: 13, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  exInput: { backgroundColor: COLORS.card2, borderRadius: 10, padding: 12, fontSize: 15, color: COLORS.text, marginBottom: 10 },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  typeBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: COLORS.card2, alignItems: 'center' },
  typeBtnActive: { backgroundColor: COLORS.primary },
  typeBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  typeBtnTextActive: { color: COLORS.text },
  muscleScroll: { marginBottom: 12 },
  muscleChip: { backgroundColor: COLORS.card2, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginRight: 8 },
  muscleChipActive: { backgroundColor: COLORS.primary },
  muscleChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  muscleChipTextActive: { color: COLORS.text },
  setsHeader: { flexDirection: 'row', alignItems: 'center', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border, marginBottom: 6 },
  setsHeaderText: { flex: 1, fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  setNum: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textSecondary, textAlign: 'center' },
  setInput: { flex: 1, backgroundColor: COLORS.card2, borderRadius: 8, padding: 8, fontSize: 14, color: COLORS.text, textAlign: 'center', marginHorizontal: 4 },
  addSetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8, paddingVertical: 8, backgroundColor: COLORS.card2, borderRadius: 10 },
  addSetBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.primary },
  addExBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, borderStyle: 'dashed' },
  addExBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
});
