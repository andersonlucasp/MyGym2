import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useDiet } from '../../contexts/DietContext';
import { Food, Meal } from '../../types';

function makeFood(): Food {
  return {
    id: `food-${Date.now()}-${Math.random()}`,
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    quantity: 100,
    unit: 'g',
  };
}

export default function CreateMealScreen() {
  const router = useRouter();
  const { addMeal } = useDiet();
  const [mealName, setMealName] = useState('');
  const [foods, setFoods] = useState<Food[]>([makeFood()]);
  const [saving, setSaving] = useState(false);

  const updateFood = (index: number, field: keyof Food, value: string) => {
    setFoods(prev => prev.map((f, i) => {
      if (i !== index) return f;
      const numFields: (keyof Food)[] = ['calories', 'protein', 'carbs', 'fat', 'quantity'];
      return { ...f, [field]: numFields.includes(field) ? parseFloat(value) || 0 : value };
    }));
  };

  const removeFood = (index: number) => {
    if (foods.length <= 1) return;
    setFoods(prev => prev.filter((_, i) => i !== index));
  };

  const totals = foods.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const handleSave = async () => {
    if (!mealName.trim()) {
      Alert.alert('Name Required', 'Please enter a meal name.');
      return;
    }
    const incomplete = foods.find(f => !f.name.trim());
    if (incomplete) {
      Alert.alert('Food Name Required', 'Please name all foods.');
      return;
    }
    setSaving(true);
    const meal: Meal = {
      id: `meal-${Date.now()}`,
      name: mealName.trim(),
      foods,
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalCarbs: totals.carbs,
      totalFat: totals.fat,
    };
    await addMeal(meal);
    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>New Meal</Text>
        <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Meal Name</Text>
        <TextInput
          style={styles.nameInput}
          placeholder="e.g. Breakfast, Pre-workout..."
          placeholderTextColor={COLORS.textSecondary}
          value={mealName}
          onChangeText={setMealName}
        />

        <Text style={[styles.label, { marginTop: 20 }]}>Foods</Text>

        {foods.map((food, i) => (
          <View key={food.id} style={styles.foodCard}>
            <View style={styles.foodHeader}>
              <Text style={styles.foodNum}>Food {i + 1}</Text>
              {foods.length > 1 && (
                <TouchableOpacity onPress={() => removeFood(i)}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              style={styles.foodNameInput}
              placeholder="Food name (e.g. Chicken Breast)"
              placeholderTextColor={COLORS.textSecondary}
              value={food.name}
              onChangeText={v => updateFood(i, 'name', v)}
            />

            <View style={styles.quantityRow}>
              <View style={styles.quantityField}>
                <Text style={styles.fieldLabel}>Quantity</Text>
                <TextInput
                  style={styles.numInput}
                  keyboardType="decimal-pad"
                  value={food.quantity > 0 ? String(food.quantity) : ''}
                  placeholder="100"
                  placeholderTextColor={COLORS.textSecondary}
                  onChangeText={v => updateFood(i, 'quantity', v)}
                />
              </View>
              <View style={styles.quantityField}>
                <Text style={styles.fieldLabel}>Unit</Text>
                <TextInput
                  style={styles.numInput}
                  value={food.unit}
                  placeholder="g"
                  placeholderTextColor={COLORS.textSecondary}
                  onChangeText={v => updateFood(i, 'unit', v)}
                />
              </View>
            </View>

            <View style={styles.macrosRow}>
              {(['calories', 'protein', 'carbs', 'fat'] as const).map(field => (
                <View key={field} style={styles.macroField}>
                  <Text style={styles.fieldLabel}>{field.charAt(0).toUpperCase() + field.slice(1)}</Text>
                  <TextInput
                    style={styles.numInput}
                    keyboardType="decimal-pad"
                    value={food[field] > 0 ? String(food[field]) : ''}
                    placeholder="0"
                    placeholderTextColor={COLORS.textSecondary}
                    onChangeText={v => updateFood(i, field, v)}
                  />
                </View>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addFoodBtn} onPress={() => setFoods(prev => [...prev, makeFood()])}>
          <Ionicons name="add-circle" size={22} color={COLORS.accent} />
          <Text style={styles.addFoodBtnText}>Add Food</Text>
        </TouchableOpacity>

        {/* Totals */}
        <View style={styles.totalsCard}>
          <Text style={styles.totalsTitle}>Meal Totals</Text>
          <View style={styles.totalsRow}>
            <View style={styles.totalItem}>
              <Text style={styles.totalValue}>{totals.calories}</Text>
              <Text style={styles.totalLabel}>kcal</Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={[styles.totalValue, { color: COLORS.primary }]}>{totals.protein}g</Text>
              <Text style={styles.totalLabel}>Protein</Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={[styles.totalValue, { color: COLORS.accent }]}>{totals.carbs}g</Text>
              <Text style={styles.totalLabel}>Carbs</Text>
            </View>
            <View style={styles.totalItem}>
              <Text style={[styles.totalValue, { color: COLORS.success }]}>{totals.fat}g</Text>
              <Text style={styles.totalLabel}>Fat</Text>
            </View>
          </View>
        </View>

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
  foodCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 14, marginBottom: 12 },
  foodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  foodNum: { fontSize: 13, fontWeight: '700', color: COLORS.accent, textTransform: 'uppercase', letterSpacing: 0.5 },
  foodNameInput: { backgroundColor: COLORS.card2, borderRadius: 10, padding: 12, fontSize: 15, color: COLORS.text, marginBottom: 10 },
  quantityRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  quantityField: { flex: 1 },
  fieldLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 },
  numInput: { backgroundColor: COLORS.card2, borderRadius: 8, padding: 10, fontSize: 14, color: COLORS.text, textAlign: 'center' },
  macrosRow: { flexDirection: 'row', gap: 8 },
  macroField: { flex: 1 },
  addFoodBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderWidth: 2, borderColor: COLORS.accent, borderRadius: 16, borderStyle: 'dashed', marginBottom: 20 },
  addFoodBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.accent },
  totalsCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16 },
  totalsTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  totalsRow: { flexDirection: 'row' },
  totalItem: { flex: 1, alignItems: 'center' },
  totalValue: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  totalLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
});
