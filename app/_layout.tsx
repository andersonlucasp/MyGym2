import { Stack } from 'expo-router';
import { WorkoutProvider } from '../contexts/WorkoutContext';
import { DietProvider } from '../contexts/DietContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <WorkoutProvider>
      <DietProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0f0f0f' } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="workout/create" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="workout/summary" options={{ headerShown: false }} />
          <Stack.Screen name="diet/create-meal" options={{ presentation: 'modal', headerShown: false }} />
          <Stack.Screen name="diet/create-meal-plan" options={{ presentation: 'modal', headerShown: false }} />
        </Stack>
      </DietProvider>
    </WorkoutProvider>
  );
}
