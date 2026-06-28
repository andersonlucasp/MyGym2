import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutPlan, WorkoutSession, Exercise, ExerciseSet } from '../types';
import { MOCK_WORKOUT_PLANS, MOCK_SESSIONS } from '../constants/mockData';

interface ActiveSession {
  plan: WorkoutPlan;
  startedAt: string;
  exercises: Exercise[];
  currentExerciseIndex: number;
  elapsedSeconds: number;
}

interface WorkoutContextType {
  workoutPlans: WorkoutPlan[];
  sessions: WorkoutSession[];
  activeSession: ActiveSession | null;
  addWorkoutPlan: (plan: WorkoutPlan) => Promise<void>;
  deleteWorkoutPlan: (id: string) => Promise<void>;
  updateWorkoutPlan: (plan: WorkoutPlan) => Promise<void>;
  startSession: (plan: WorkoutPlan) => void;
  completeSet: (exerciseIndex: number, setIndex: number) => void;
  updateSetValue: (exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: number) => void;
  addSetToExercise: (exerciseIndex: number) => void;
  setCurrentExercise: (index: number) => void;
  finishSession: (duration: number) => Promise<WorkoutSession>;
  cancelSession: () => void;
}

const WorkoutContext = createContext<WorkoutContextType | null>(null);

const PLANS_KEY = '@mygym2_plans';
const SESSIONS_KEY = '@mygym2_sessions';

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const plansJson = await AsyncStorage.getItem(PLANS_KEY);
      const sessionsJson = await AsyncStorage.getItem(SESSIONS_KEY);
      if (plansJson) {
        setWorkoutPlans(JSON.parse(plansJson));
      } else {
        setWorkoutPlans(MOCK_WORKOUT_PLANS);
        await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(MOCK_WORKOUT_PLANS));
      }
      if (sessionsJson) {
        setSessions(JSON.parse(sessionsJson));
      } else {
        setSessions(MOCK_SESSIONS);
        await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(MOCK_SESSIONS));
      }
    } catch (e) {
      setWorkoutPlans(MOCK_WORKOUT_PLANS);
      setSessions(MOCK_SESSIONS);
    }
  };

  const addWorkoutPlan = useCallback(async (plan: WorkoutPlan) => {
    const updated = [...workoutPlans, plan];
    setWorkoutPlans(updated);
    await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(updated));
  }, [workoutPlans]);

  const deleteWorkoutPlan = useCallback(async (id: string) => {
    const updated = workoutPlans.filter(p => p.id !== id);
    setWorkoutPlans(updated);
    await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(updated));
  }, [workoutPlans]);

  const updateWorkoutPlan = useCallback(async (plan: WorkoutPlan) => {
    const updated = workoutPlans.map(p => p.id === plan.id ? plan : p);
    setWorkoutPlans(updated);
    await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(updated));
  }, [workoutPlans]);

  const startSession = useCallback((plan: WorkoutPlan) => {
    const freshExercises: Exercise[] = plan.exercises.map(ex => ({
      ...ex,
      sets: ex.sets.map(s => ({ ...s, completed: false })),
    }));
    setActiveSession({
      plan,
      startedAt: new Date().toISOString(),
      exercises: freshExercises,
      currentExerciseIndex: 0,
      elapsedSeconds: 0,
    });
  }, []);

  const completeSet = useCallback((exerciseIndex: number, setIndex: number) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, ei) => {
        if (ei !== exerciseIndex) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si === setIndex ? { ...s, completed: !s.completed } : s
          ),
        };
      });
      return { ...prev, exercises };
    });
  }, []);

  const updateSetValue = useCallback((exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: number) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, ei) => {
        if (ei !== exerciseIndex) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si === setIndex ? { ...s, [field]: value } : s
          ),
        };
      });
      return { ...prev, exercises };
    });
  }, []);

  const addSetToExercise = useCallback((exerciseIndex: number) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      const exercises = prev.exercises.map((ex, ei) => {
        if (ei !== exerciseIndex) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        const newSet: ExerciseSet = {
          id: `set-${Date.now()}`,
          reps: lastSet?.reps ?? 10,
          weight: lastSet?.weight ?? 0,
          completed: false,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      });
      return { ...prev, exercises };
    });
  }, []);

  const setCurrentExercise = useCallback((index: number) => {
    setActiveSession(prev => {
      if (!prev) return prev;
      return { ...prev, currentExerciseIndex: index };
    });
  }, []);

  const finishSession = useCallback(async (duration: number): Promise<WorkoutSession> => {
    if (!activeSession) throw new Error('No active session');
    const totalVolume = activeSession.exercises.reduce((total, ex) =>
      total + ex.sets.reduce((s, set) => s + (set.completed ? set.weight * set.reps : 0), 0), 0
    );
    const session: WorkoutSession = {
      id: `sess-${Date.now()}`,
      workoutPlanId: activeSession.plan.id,
      workoutName: activeSession.plan.name,
      startedAt: activeSession.startedAt,
      finishedAt: new Date().toISOString(),
      duration,
      exercises: activeSession.exercises,
      totalVolume,
    };
    const updatedSessions = [session, ...sessions];
    setSessions(updatedSessions);
    await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));

    const updatedPlans = workoutPlans.map(p =>
      p.id === activeSession.plan.id ? { ...p, lastDoneAt: new Date().toISOString() } : p
    );
    setWorkoutPlans(updatedPlans);
    await AsyncStorage.setItem(PLANS_KEY, JSON.stringify(updatedPlans));

    setActiveSession(null);
    return session;
  }, [activeSession, sessions, workoutPlans]);

  const cancelSession = useCallback(() => {
    setActiveSession(null);
  }, []);

  return (
    <WorkoutContext.Provider value={{
      workoutPlans, sessions, activeSession,
      addWorkoutPlan, deleteWorkoutPlan, updateWorkoutPlan,
      startSession, completeSet, updateSetValue, addSetToExercise,
      setCurrentExercise, finishSession, cancelSession,
    }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkout must be used within WorkoutProvider');
  return ctx;
}
