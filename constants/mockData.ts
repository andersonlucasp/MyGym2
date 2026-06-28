import { WorkoutPlan, WorkoutSession, Meal, MealPlan } from '../types';

export const MOCK_WORKOUT_PLANS: WorkoutPlan[] = [
  {
    id: 'plan-1',
    name: 'Push Day',
    createdAt: '2024-01-10T08:00:00.000Z',
    lastDoneAt: '2024-06-20T09:30:00.000Z',
    exercises: [
      {
        id: 'ex-1',
        name: 'Bench Press',
        type: 'strength',
        muscleGroup: 'Chest',
        sets: [
          { id: 's1', reps: 10, weight: 80, completed: false },
          { id: 's2', reps: 8, weight: 85, completed: false },
          { id: 's3', reps: 6, weight: 90, completed: false },
        ],
      },
      {
        id: 'ex-2',
        name: 'Overhead Press',
        type: 'strength',
        muscleGroup: 'Shoulders',
        sets: [
          { id: 's4', reps: 10, weight: 50, completed: false },
          { id: 's5', reps: 8, weight: 55, completed: false },
          { id: 's6', reps: 6, weight: 60, completed: false },
        ],
      },
      {
        id: 'ex-3',
        name: 'Tricep Dips',
        type: 'strength',
        muscleGroup: 'Triceps',
        sets: [
          { id: 's7', reps: 12, weight: 0, completed: false },
          { id: 's8', reps: 10, weight: 0, completed: false },
          { id: 's9', reps: 8, weight: 0, completed: false },
        ],
      },
      {
        id: 'ex-4',
        name: 'Cable Flyes',
        type: 'strength',
        muscleGroup: 'Chest',
        sets: [
          { id: 's10', reps: 15, weight: 20, completed: false },
          { id: 's11', reps: 12, weight: 22.5, completed: false },
          { id: 's12', reps: 10, weight: 25, completed: false },
        ],
      },
    ],
  },
  {
    id: 'plan-2',
    name: 'Pull Day',
    createdAt: '2024-01-11T08:00:00.000Z',
    lastDoneAt: '2024-06-19T10:00:00.000Z',
    exercises: [
      {
        id: 'ex-5',
        name: 'Deadlift',
        type: 'strength',
        muscleGroup: 'Back',
        sets: [
          { id: 's13', reps: 5, weight: 120, completed: false },
          { id: 's14', reps: 5, weight: 130, completed: false },
          { id: 's15', reps: 3, weight: 140, completed: false },
        ],
      },
      {
        id: 'ex-6',
        name: 'Pull-ups',
        type: 'strength',
        muscleGroup: 'Back',
        sets: [
          { id: 's16', reps: 10, weight: 0, completed: false },
          { id: 's17', reps: 8, weight: 0, completed: false },
          { id: 's18', reps: 6, weight: 0, completed: false },
        ],
      },
      {
        id: 'ex-7',
        name: 'Barbell Row',
        type: 'strength',
        muscleGroup: 'Back',
        sets: [
          { id: 's19', reps: 10, weight: 70, completed: false },
          { id: 's20', reps: 8, weight: 75, completed: false },
          { id: 's21', reps: 6, weight: 80, completed: false },
        ],
      },
      {
        id: 'ex-8',
        name: 'Bicep Curls',
        type: 'strength',
        muscleGroup: 'Biceps',
        sets: [
          { id: 's22', reps: 12, weight: 15, completed: false },
          { id: 's23', reps: 10, weight: 17.5, completed: false },
          { id: 's24', reps: 8, weight: 20, completed: false },
        ],
      },
    ],
  },
  {
    id: 'plan-3',
    name: 'Leg Day',
    createdAt: '2024-01-12T08:00:00.000Z',
    lastDoneAt: '2024-06-17T08:00:00.000Z',
    exercises: [
      {
        id: 'ex-9',
        name: 'Back Squat',
        type: 'strength',
        muscleGroup: 'Quads',
        sets: [
          { id: 's25', reps: 8, weight: 100, completed: false },
          { id: 's26', reps: 6, weight: 110, completed: false },
          { id: 's27', reps: 5, weight: 120, completed: false },
        ],
      },
      {
        id: 'ex-10',
        name: 'Romanian Deadlift',
        type: 'strength',
        muscleGroup: 'Hamstrings',
        sets: [
          { id: 's28', reps: 10, weight: 80, completed: false },
          { id: 's29', reps: 8, weight: 85, completed: false },
          { id: 's30', reps: 6, weight: 90, completed: false },
        ],
      },
      {
        id: 'ex-11',
        name: 'Leg Press',
        type: 'strength',
        muscleGroup: 'Quads',
        sets: [
          { id: 's31', reps: 12, weight: 150, completed: false },
          { id: 's32', reps: 10, weight: 160, completed: false },
          { id: 's33', reps: 8, weight: 170, completed: false },
        ],
      },
      {
        id: 'ex-12',
        name: 'Calf Raises',
        type: 'strength',
        muscleGroup: 'Calves',
        sets: [
          { id: 's34', reps: 20, weight: 60, completed: false },
          { id: 's35', reps: 18, weight: 60, completed: false },
          { id: 's36', reps: 15, weight: 65, completed: false },
        ],
      },
    ],
  },
  {
    id: 'plan-4',
    name: 'Cardio Blast',
    createdAt: '2024-01-15T08:00:00.000Z',
    lastDoneAt: '2024-06-21T07:00:00.000Z',
    exercises: [
      {
        id: 'ex-13',
        name: 'Treadmill Run',
        type: 'cardio',
        muscleGroup: 'Full Body',
        sets: [
          { id: 's37', reps: 1, weight: 0, duration: 1200, completed: false },
        ],
      },
      {
        id: 'ex-14',
        name: 'Rowing Machine',
        type: 'cardio',
        muscleGroup: 'Full Body',
        sets: [
          { id: 's38', reps: 1, weight: 0, duration: 600, completed: false },
        ],
      },
      {
        id: 'ex-15',
        name: 'Jump Rope',
        type: 'cardio',
        muscleGroup: 'Full Body',
        sets: [
          { id: 's39', reps: 1, weight: 0, duration: 300, completed: false },
          { id: 's40', reps: 1, weight: 0, duration: 300, completed: false },
          { id: 's41', reps: 1, weight: 0, duration: 300, completed: false },
        ],
      },
    ],
  },
];

const makeSession = (
  id: string,
  planId: string,
  name: string,
  daysAgo: number,
  duration: number,
  volume: number,
  exercises: WorkoutPlan['exercises']
): WorkoutSession => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const startedAt = new Date(d);
  const finishedAt = new Date(d.getTime() + duration * 1000);
  return {
    id,
    workoutPlanId: planId,
    workoutName: name,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    duration,
    exercises: exercises.map(ex => ({
      ...ex,
      sets: ex.sets.map(s => ({ ...s, completed: true })),
    })),
    totalVolume: volume,
  };
};

export const MOCK_SESSIONS: WorkoutSession[] = [
  makeSession('sess-1', 'plan-1', 'Push Day', 1, 3600, 4500, MOCK_WORKOUT_PLANS[0].exercises),
  makeSession('sess-2', 'plan-2', 'Pull Day', 2, 3900, 5200, MOCK_WORKOUT_PLANS[1].exercises),
  makeSession('sess-3', 'plan-3', 'Leg Day', 4, 4200, 7800, MOCK_WORKOUT_PLANS[2].exercises),
  makeSession('sess-4', 'plan-4', 'Cardio Blast', 5, 2700, 0, MOCK_WORKOUT_PLANS[3].exercises),
  makeSession('sess-5', 'plan-1', 'Push Day', 8, 3500, 4300, MOCK_WORKOUT_PLANS[0].exercises),
  makeSession('sess-6', 'plan-2', 'Pull Day', 9, 4000, 5400, MOCK_WORKOUT_PLANS[1].exercises),
  makeSession('sess-7', 'plan-3', 'Leg Day', 11, 4500, 8100, MOCK_WORKOUT_PLANS[2].exercises),
  makeSession('sess-8', 'plan-1', 'Push Day', 15, 3700, 4600, MOCK_WORKOUT_PLANS[0].exercises),
  makeSession('sess-9', 'plan-2', 'Pull Day', 16, 3800, 5100, MOCK_WORKOUT_PLANS[1].exercises),
  makeSession('sess-10', 'plan-4', 'Cardio Blast', 18, 2800, 0, MOCK_WORKOUT_PLANS[3].exercises),
];

const MOCK_MEALS: Meal[] = [
  {
    id: 'meal-1',
    name: 'Breakfast',
    totalCalories: 520,
    totalProtein: 42,
    totalCarbs: 55,
    totalFat: 12,
    foods: [
      { id: 'f1', name: 'Oats', calories: 150, protein: 5, carbs: 27, fat: 3, quantity: 80, unit: 'g' },
      { id: 'f2', name: 'Whey Protein', calories: 120, protein: 25, carbs: 4, fat: 2, quantity: 30, unit: 'g' },
      { id: 'f3', name: 'Banana', calories: 90, protein: 1, carbs: 23, fat: 0, quantity: 1, unit: 'unit' },
      { id: 'f4', name: 'Milk (2%)', calories: 160, protein: 11, carbs: 12, fat: 7, quantity: 300, unit: 'ml' },
    ],
  },
  {
    id: 'meal-2',
    name: 'Lunch',
    totalCalories: 680,
    totalProtein: 55,
    totalCarbs: 65,
    totalFat: 14,
    foods: [
      { id: 'f5', name: 'Chicken Breast', calories: 280, protein: 52, carbs: 0, fat: 6, quantity: 200, unit: 'g' },
      { id: 'f6', name: 'Brown Rice', calories: 220, protein: 5, carbs: 45, fat: 2, quantity: 100, unit: 'g' },
      { id: 'f7', name: 'Broccoli', calories: 55, protein: 4, carbs: 10, fat: 1, quantity: 150, unit: 'g' },
      { id: 'f8', name: 'Olive Oil', calories: 120, protein: 0, carbs: 0, fat: 14, quantity: 10, unit: 'ml' },
    ],
  },
  {
    id: 'meal-3',
    name: 'Pre-Workout Snack',
    totalCalories: 310,
    totalProtein: 20,
    totalCarbs: 42,
    totalFat: 5,
    foods: [
      { id: 'f9', name: 'Greek Yogurt', calories: 130, protein: 17, carbs: 9, fat: 3, quantity: 150, unit: 'g' },
      { id: 'f10', name: 'Granola', calories: 120, protein: 3, carbs: 22, fat: 3, quantity: 40, unit: 'g' },
      { id: 'f11', name: 'Blueberries', calories: 60, protein: 1, carbs: 14, fat: 0, quantity: 80, unit: 'g' },
    ],
  },
  {
    id: 'meal-4',
    name: 'Dinner',
    totalCalories: 750,
    totalProtein: 60,
    totalCarbs: 70,
    totalFat: 18,
    foods: [
      { id: 'f12', name: 'Salmon', calories: 350, protein: 40, carbs: 0, fat: 20, quantity: 200, unit: 'g' },
      { id: 'f13', name: 'Sweet Potato', calories: 180, protein: 3, carbs: 42, fat: 0, quantity: 200, unit: 'g' },
      { id: 'f14', name: 'Spinach Salad', calories: 40, protein: 4, carbs: 6, fat: 0, quantity: 100, unit: 'g' },
      { id: 'f15', name: 'Avocado', calories: 180, protein: 2, carbs: 10, fat: 16, quantity: 100, unit: 'g' },
    ],
  },
];

export const MOCK_MEAL_PLANS: MealPlan[] = [
  {
    id: 'mp-1',
    name: 'Muscle Gain Plan',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    createdAt: '2024-01-15T08:00:00.000Z',
    meals: [MOCK_MEALS[0], MOCK_MEALS[1], MOCK_MEALS[2], MOCK_MEALS[3]],
  },
  {
    id: 'mp-2',
    name: 'Weekend Refeed',
    days: ['Saturday', 'Sunday'],
    createdAt: '2024-01-15T08:00:00.000Z',
    meals: [MOCK_MEALS[0], MOCK_MEALS[1], MOCK_MEALS[3]],
  },
];

export const MOTIVATIONAL_QUOTES = [
  "The only bad workout is the one that didn't happen.",
  "Push yourself because no one else is going to do it for you.",
  "Your body can stand almost anything. It's your mind you have to convince.",
  "Success starts with self-discipline.",
  "The pain you feel today will be the strength you feel tomorrow.",
  "Don't stop when you're tired. Stop when you're done.",
  "Train insane or remain the same.",
];
