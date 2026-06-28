import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Meal, MealPlan, TodayLog } from '../types';
import { MOCK_MEAL_PLANS } from '../constants/mockData';

interface DietContextType {
  meals: Meal[];
  mealPlans: MealPlan[];
  todayLog: TodayLog;
  addMeal: (meal: Meal) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  addMealPlan: (plan: MealPlan) => Promise<void>;
  deleteMealPlan: (id: string) => Promise<void>;
  logMealToday: (meal: Meal) => Promise<void>;
  removeMealFromToday: (mealId: string) => Promise<void>;
}

const DietContext = createContext<DietContextType | null>(null);

const MEALS_KEY = '@mygym2_meals';
const MEAL_PLANS_KEY = '@mygym2_meal_plans';
const TODAY_LOG_KEY = '@mygym2_today_log';

function computeTotals(meals: Meal[]): Omit<TodayLog, 'date' | 'meals'> {
  return meals.reduce(
    (acc, m) => ({
      totalCalories: acc.totalCalories + m.totalCalories,
      totalProtein: acc.totalProtein + m.totalProtein,
      totalCarbs: acc.totalCarbs + m.totalCarbs,
      totalFat: acc.totalFat + m.totalFat,
    }),
    { totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 }
  );
}

const TODAY = new Date().toISOString().split('T')[0];

export function DietProvider({ children }: { children: React.ReactNode }) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [todayLog, setTodayLog] = useState<TodayLog>({
    date: TODAY,
    meals: [],
    totalCalories: 0,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const mealsJson = await AsyncStorage.getItem(MEALS_KEY);
      const plansJson = await AsyncStorage.getItem(MEAL_PLANS_KEY);
      const todayJson = await AsyncStorage.getItem(TODAY_LOG_KEY);

      const allMeals = MOCK_MEAL_PLANS.flatMap(p => p.meals);
      if (mealsJson) {
        setMeals(JSON.parse(mealsJson));
      } else {
        setMeals(allMeals);
        await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(allMeals));
      }
      if (plansJson) {
        setMealPlans(JSON.parse(plansJson));
      } else {
        setMealPlans(MOCK_MEAL_PLANS);
        await AsyncStorage.setItem(MEAL_PLANS_KEY, JSON.stringify(MOCK_MEAL_PLANS));
      }
      if (todayJson) {
        const log: TodayLog = JSON.parse(todayJson);
        if (log.date === TODAY) {
          setTodayLog(log);
        } else {
          const fresh: TodayLog = { date: TODAY, meals: [], totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 };
          setTodayLog(fresh);
          await AsyncStorage.setItem(TODAY_LOG_KEY, JSON.stringify(fresh));
        }
      }
    } catch (e) {
      const allMeals = MOCK_MEAL_PLANS.flatMap(p => p.meals);
      setMeals(allMeals);
      setMealPlans(MOCK_MEAL_PLANS);
    }
  };

  const addMeal = useCallback(async (meal: Meal) => {
    const updated = [...meals, meal];
    setMeals(updated);
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(updated));
  }, [meals]);

  const deleteMeal = useCallback(async (id: string) => {
    const updated = meals.filter(m => m.id !== id);
    setMeals(updated);
    await AsyncStorage.setItem(MEALS_KEY, JSON.stringify(updated));
  }, [meals]);

  const addMealPlan = useCallback(async (plan: MealPlan) => {
    const updated = [...mealPlans, plan];
    setMealPlans(updated);
    await AsyncStorage.setItem(MEAL_PLANS_KEY, JSON.stringify(updated));
  }, [mealPlans]);

  const deleteMealPlan = useCallback(async (id: string) => {
    const updated = mealPlans.filter(p => p.id !== id);
    setMealPlans(updated);
    await AsyncStorage.setItem(MEAL_PLANS_KEY, JSON.stringify(updated));
  }, [mealPlans]);

  const logMealToday = useCallback(async (meal: Meal) => {
    const updatedMeals = [...todayLog.meals, meal];
    const totals = computeTotals(updatedMeals);
    const updated: TodayLog = { date: TODAY, meals: updatedMeals, ...totals };
    setTodayLog(updated);
    await AsyncStorage.setItem(TODAY_LOG_KEY, JSON.stringify(updated));
  }, [todayLog]);

  const removeMealFromToday = useCallback(async (mealId: string) => {
    const updatedMeals = todayLog.meals.filter(m => m.id !== mealId);
    const totals = computeTotals(updatedMeals);
    const updated: TodayLog = { date: TODAY, meals: updatedMeals, ...totals };
    setTodayLog(updated);
    await AsyncStorage.setItem(TODAY_LOG_KEY, JSON.stringify(updated));
  }, [todayLog]);

  return (
    <DietContext.Provider value={{
      meals, mealPlans, todayLog,
      addMeal, deleteMeal, addMealPlan, deleteMealPlan,
      logMealToday, removeMealFromToday,
    }}>
      {children}
    </DietContext.Provider>
  );
}

export function useDiet() {
  const ctx = useContext(DietContext);
  if (!ctx) throw new Error('useDiet must be used within DietProvider');
  return ctx;
}
