import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { Meal } from '../types';

interface MealCardProps {
  meal: Meal;
  onLog?: () => void;
  onDelete?: () => void;
}

export default function MealCard({ meal, onLog, onDelete }: MealCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <Ionicons name="restaurant" size={18} color={COLORS.accent} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{meal.name}</Text>
          <Text style={styles.cals}>{meal.totalCalories} kcal</Text>
        </View>
        {onDelete && (
          <TouchableOpacity onPress={onDelete}>
            <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.macros}>
        P: {meal.totalProtein}g • C: {meal.totalCarbs}g • F: {meal.totalFat}g
      </Text>
      {onLog && (
        <TouchableOpacity style={styles.logBtn} onPress={onLog} activeOpacity={0.8}>
          <Ionicons name="add-circle-outline" size={16} color={COLORS.text} />
          <Text style={styles.logBtnText}>Log to Today</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginBottom: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  icon: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.card2, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  cals: { fontSize: 12, color: COLORS.textSecondary },
  macros: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  logBtn: { backgroundColor: COLORS.accent, borderRadius: 10, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  logBtnText: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
});
