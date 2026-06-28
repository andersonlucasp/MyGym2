export interface Exercise {
  id: string;
  name: string;
  type: 'strength' | 'cardio';
  muscleGroup?: string;
  sets: ExerciseSet[];
}

export interface ExerciseSet {
  id: string;
  reps: number;
  weight: number;
  duration?: number;
  completed: boolean;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  exercises: Exercise[];
  createdAt: string;
  lastDoneAt?: string;
}

export interface WorkoutSession {
  id: string;
  workoutPlanId: string;
  workoutName: string;
  startedAt: string;
  finishedAt?: string;
  duration?: number;
  exercises: Exercise[];
  totalVolume: number;
}

export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
  unit: string;
}

export interface Meal {
  id: string;
  name: string;
  foods: Food[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface MealPlan {
  id: string;
  name: string;
  meals: Meal[];
  days: string[];
  createdAt: string;
}

export interface TodayLog {
  date: string;
  meals: Meal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}
