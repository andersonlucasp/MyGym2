import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useDiet } from '../../contexts/DietContext';
import { Meal, MealPlan } from '../../types';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CreateMealPlanScreen() {
  const router = useRouter();
  const { meals, addMealPlan } = useDiet();
  const [planName, setPlanName] = useState('');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedMeals, setSelectedMeals] = useState<Meal[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleDay = (day: string) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleMeal = (meal: Meal) => {
    setSelectedMeals(prev =>
      prev.find(m => m.id === meal.id)
        ? prev.filter(m => m.id !== meal.id)
        : [...prev, meal]
    );
  };

  const totalCalories = selectedMeals.reduce((a, m) => a + m.totalCalories, 0);
  const totalProtein = selectedMeals.reduce((a, m) => a + m.totalProtein, 0);

  const handleSave = async () => {
    if (!planName.trim()) {
      Alert.alert('Name Required', 'Please enter a plan name.');
      return;
    }
    if (selectedDays.length === 0) {
      Alert.alert('Days Required', 'Please select at least one day.');
      return;
    }
    if (selectedMeals.length === 0) {
      Alert.alert('Meals Required', 'Please select at least one meal.');
      return;
    }
    setSaving(true);
    const plan: MealPlan = {
      id: `mp-${Date.now()}`,
      name: planName.trim(),
      meals: selectedMeals,
      days: selectedDays,
      createdAt: new Date().toISOString(),
    };
    await addMealPlan(plan);
    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Meal Plan</Text>
        <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Plan Name</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="e.g. Bulking Plan, Cutting Plan..."
          placeholderTextColor={COLORS.textSecondary}
          value={planName}
          onChangeText={setPlanName}
        />

        {/* Days Selector */}
        <Text style={[styles.label, { marginTop: 20 }]}>Active Days</Text>
        <View style={styles.daysRow}>
          {ALL_DAYS.map((day, i) => {
            const selected = selectedDays.includes(day);
            return (
              <TouchableOpacity
                key={day}
                style={[styles.dayBtn, selected && styles.dayBtnActive]}
                onPress={() => toggleDay(day)}
              >
                <Text style={[styles.dayBtnText, selected && styles.dayBtnTextActive]}>
                  {DAY_LABELS[i]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Shortcut buttons */}
        <View style={styles.shortcutRow}>
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => setSelectedDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])}>
            <Text style={styles.shortcutText}>Weekdays</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => setSelectedDays(['Saturday', 'Sunday'])}>
            <Text style={styles.shortcutText}>Weekend</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => setSelectedDays([...ALL_DAYS])}>
            <Text style={styles.shortcutText}>All Days</Text>
          </TouchableOpacity>
        </View>

        {/* Meal Selection */}
        <Text style={[styles.label, { marginTop: 20 }]}>Select Meals</Text>

        {meals.length === 0 ? (
          <View style={styles.noMeals}>
            <Text style={styles.noMealsText}>No meals available. Create meals first!</Text>
            <TouchableOpacity style={styles.createMealBtn} onPress={() => router.push('/diet/create-meal')}>
              <Text style={styles.createMealBtnText}>Create Meal</Text>
            </TouchableOpacity>
          </View>
        ) : (
          meals.map(meal => {
            const selected = !!selectedMeals.find(m => m.id === meal.id);
            return (
              <TouchableOpacity
                key={meal.id}
                style={[styles.mealItem, selected && styles.mealItemSelected]}
                onPress={() => toggleMeal(meal)}
                activeOpacity={0.7}
              >
                <View style={styles.mealItemLeft}>
                  <View style={[styles.mealCheck, selected && styles.mealCheckSelected]}>
                    {selected && <Ionicons name="checkmark" size={14} color={COLORS.text} />}
                  </View>
                  <View>
                    <Text style={styles.mealItemName}>{meal.name}</Text>
                    <Text style={styles.mealItemMeta}>
                      {meal.totalCalories} kcal • P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* Plan Summary */}
        {selectedMeals.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Plan Summary</Text>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{totalCalories}</Text>
                <Text style={styles.summaryLabel}>kcal/day</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: COLORS.primary }]}>{totalProtein}g</Text>
                <Text style={styles.summaryLabel}>Protein</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{selectedMeals.length}</Text>
                <Text style={styles.summaryLabel}>Meals</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{selectedDays.length}</Text>
                <Text style={styles.summaryLabel}>Days</Text>
              </View>
            </View>
          </View>
        )}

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
  saveBtn: { backgroundColor: COLORS.accent, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  saveBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  scroll: { padding: 16 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  nameInput: { backgroundColor: COLORS.card, borderRadius: 12, padding: 14, fontSize: 16, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border },
  daysRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 10 },
  dayBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  dayBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dayBtnText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  dayBtnTextActive: { color: COLORS.text },
  shortcutRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  shortcutBtn: { flex: 1, backgroundColor: COLORS.card2, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  shortcutText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  noMeals: { backgroundColor: COLORS.card, borderRadius: 14, padding: 20, alignItems: 'center', gap: 12 },
  noMealsText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
  createMealBtn: { backgroundColor: COLORS.accent, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 },
  createMealBtnText: { color: COLORS.text, fontWeight: '700' },
  mealItem: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  mealItemSelected: { borderColor: COLORS.accent, backgroundColor: COLORS.card },
  mealItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  mealCheck: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  mealCheckSelected: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  mealItemName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  mealItemMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  summaryCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginTop: 16 },
  summaryTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  summaryRow: { flexDirection: 'row' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  summaryLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
});
