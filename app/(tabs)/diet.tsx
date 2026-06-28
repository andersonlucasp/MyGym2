import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useDiet } from '../../contexts/DietContext';

const CALORIE_GOAL = 2500;
const PROTEIN_GOAL = 180;
const CARBS_GOAL = 280;
const FAT_GOAL = 80;

function MacroBar({ label, current, goal, color }: { label: string; current: number; goal: number; color: string }) {
  const pct = Math.min(current / goal, 1);
  return (
    <View style={macroStyles.wrap}>
      <View style={macroStyles.labelRow}>
        <Text style={macroStyles.label}>{label}</Text>
        <Text style={macroStyles.value}>{current}g / {goal}g</Text>
      </View>
      <View style={macroStyles.track}>
        <View style={[macroStyles.fill, { width: `${pct * 100}%` as any, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const macroStyles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  value: { fontSize: 12, color: COLORS.textSecondary },
  track: { height: 8, backgroundColor: COLORS.card2, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});

export default function DietScreen() {
  const router = useRouter();
  const { mealPlans, todayLog, deleteMealPlan, logMealToday, removeMealFromToday } = useDiet();

  const calPct = Math.min(todayLog.totalCalories / CALORIE_GOAL, 1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Diet</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/diet/create-meal-plan')}>
          <Ionicons name="add" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Calories Ring */}
        <View style={styles.caloriesCard}>
          <View style={styles.ringWrap}>
            <View style={styles.ring}>
              <View style={styles.ringInner}>
                <Text style={styles.ringValue}>{todayLog.totalCalories}</Text>
                <Text style={styles.ringLabel}>kcal</Text>
              </View>
            </View>
            {/* Simple arc indicator */}
            <Text style={styles.ringGoal}>Goal: {CALORIE_GOAL} kcal</Text>
            <View style={styles.calorieBar}>
              <View style={[styles.calorieBarFill, { width: `${calPct * 100}%` as any }]} />
            </View>
          </View>

          <View style={styles.macrosWrap}>
            <MacroBar label="Protein" current={todayLog.totalProtein} goal={PROTEIN_GOAL} color={COLORS.primary} />
            <MacroBar label="Carbs" current={todayLog.totalCarbs} goal={CARBS_GOAL} color={COLORS.accent} />
            <MacroBar label="Fat" current={todayLog.totalFat} goal={FAT_GOAL} color={COLORS.success} />
          </View>
        </View>

        {/* Today's Meals */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>
          <TouchableOpacity onPress={() => router.push('/diet/create-meal')}>
            <Text style={styles.seeAll}>Add Meal +</Text>
          </TouchableOpacity>
        </View>

        {todayLog.meals.length === 0 ? (
          <View style={styles.emptyMeals}>
            <Text style={styles.emptyMealsText}>No meals logged today. Add a meal to start tracking!</Text>
          </View>
        ) : (
          todayLog.meals.map(meal => (
            <View key={meal.id} style={styles.mealCard}>
              <View style={styles.mealCardTop}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <TouchableOpacity onPress={() => removeMealFromToday(meal.id)}>
                  <Ionicons name="close-circle" size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.mealCals}>{meal.totalCalories} kcal</Text>
              <Text style={styles.mealMacros}>
                P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
              </Text>
            </View>
          ))
        )}

        {/* Meal Plans */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Meal Plans</Text>
          <TouchableOpacity onPress={() => router.push('/diet/create-meal-plan')}>
            <Text style={styles.seeAll}>New +</Text>
          </TouchableOpacity>
        </View>

        {mealPlans.map(plan => (
          <View key={plan.id} style={styles.planCard}>
            <View style={styles.planTop}>
              <View style={styles.planIcon}>
                <Ionicons name="nutrition" size={20} color={COLORS.accent} />
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planMeta}>
                  {plan.meals.length} meals • {plan.days.slice(0, 3).join(', ')}{plan.days.length > 3 ? '...' : ''}
                </Text>
              </View>
              <TouchableOpacity onPress={() => {
                Alert.alert('Delete Plan', `Delete "${plan.name}"?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: () => deleteMealPlan(plan.id) },
                ]);
              }}>
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
            <View style={styles.planMeals}>
              {plan.meals.map(meal => (
                <TouchableOpacity
                  key={meal.id}
                  style={styles.planMealChip}
                  onPress={() => logMealToday(meal)}
                >
                  <Text style={styles.planMealChipText}>{meal.name}</Text>
                  <Text style={styles.planMealCals}>{meal.totalCalories} kcal</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.logHint}>Tap a meal to log it to today</Text>
          </View>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16, paddingBottom: 32 },
  caloriesCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 16, marginBottom: 20 },
  ringWrap: { alignItems: 'center', marginBottom: 16 },
  ring: { width: 120, height: 120, borderRadius: 60, borderWidth: 8, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  ringInner: { alignItems: 'center' },
  ringValue: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  ringLabel: { fontSize: 12, color: COLORS.textSecondary },
  ringGoal: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 8 },
  calorieBar: { width: '80%', height: 6, backgroundColor: COLORS.card2, borderRadius: 3, overflow: 'hidden' },
  calorieBarFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  macrosWrap: { marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  seeAll: { fontSize: 14, color: COLORS.accent, fontWeight: '600' },
  emptyMeals: { backgroundColor: COLORS.card, borderRadius: 14, padding: 16, marginBottom: 16 },
  emptyMealsText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  mealCard: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 8 },
  mealCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mealName: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  mealCals: { fontSize: 20, fontWeight: '700', color: COLORS.accent },
  mealMacros: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  planCard: { backgroundColor: COLORS.card, borderRadius: 18, padding: 16, marginBottom: 12 },
  planTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  planIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  planInfo: { flex: 1 },
  planName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  planMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  planMeals: { gap: 8 },
  planMealChip: { backgroundColor: COLORS.card2, borderRadius: 10, padding: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planMealChipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  planMealCals: { fontSize: 12, color: COLORS.textSecondary },
  logHint: { fontSize: 11, color: COLORS.textSecondary, marginTop: 8, textAlign: 'center', fontStyle: 'italic' },
});
