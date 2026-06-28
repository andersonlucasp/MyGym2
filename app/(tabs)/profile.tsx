import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { useWorkout } from '../../contexts/WorkoutContext';

function formatMemberSince(): string {
  return new Date(2024, 0, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function computeStreak(sessions: { startedAt: string }[]): { current: number; best: number } {
  if (!sessions.length) return { current: 0, best: 0 };
  const sorted = [...sessions].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  const dates = sorted.map(s => new Date(s.startedAt).toDateString());
  const unique = [...new Set(dates)];
  let current = 0;
  let best = 0;
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < unique.length; i++) {
    const d = new Date(unique[i]);
    const expected = new Date(today);
    expected.setDate(today.getDate() - i);
    if (d.toDateString() === expected.toDateString()) {
      streak++;
      if (i === 0) current = streak;
    } else {
      if (streak > best) best = streak;
      streak = 1;
    }
  }
  if (streak > best) best = streak;
  return { current, best };
}

export default function ProfileScreen() {
  const { sessions } = useWorkout();
  const [notifications, setNotifications] = useState(true);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');

  const totalVolume = useMemo(() => sessions.reduce((a, s) => a + s.totalVolume, 0), [sessions]);
  const { current: currentStreak, best: bestStreak } = useMemo(() => computeStreak(sessions), [sessions]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          <Text style={styles.name}>Athlete</Text>
          <Text style={styles.memberSince}>Member since {formatMemberSince()}</Text>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{sessions.length}</Text>
            <Text style={styles.statLabel}>Total{'\n'}Workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{(totalVolume / 1000).toFixed(0)}t</Text>
            <Text style={styles.statLabel}>Volume{'\n'}Lifted</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.success }]}>{currentStreak}</Text>
            <Text style={styles.statLabel}>Current{'\n'}Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.accent }]}>{bestStreak}</Text>
            <Text style={styles.statLabel}>Best{'\n'}Streak</Text>
          </View>
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>

        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FF9F0A30' }]}>
                <Ionicons name="notifications-outline" size={18} color="#FF9F0A" />
              </View>
              <Text style={styles.settingLabel}>Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.text}
            />
          </View>

          <View style={styles.settingSep} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#30D15830' }]}>
                <Ionicons name="scale-outline" size={18} color={COLORS.success} />
              </View>
              <Text style={styles.settingLabel}>Weight Unit</Text>
            </View>
            <View style={styles.unitToggle}>
              <TouchableOpacity
                style={[styles.unitBtn, weightUnit === 'kg' && styles.unitBtnActive]}
                onPress={() => setWeightUnit('kg')}
              >
                <Text style={[styles.unitBtnText, weightUnit === 'kg' && styles.unitBtnTextActive]}>kg</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.unitBtn, weightUnit === 'lb' && styles.unitBtnActive]}
                onPress={() => setWeightUnit('lb')}
              >
                <Text style={[styles.unitBtnText, weightUnit === 'lb' && styles.unitBtnTextActive]}>lb</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.settingSep} />

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#6C63FF30' }]}>
                <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.settingLabel}>About</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>

          <View style={styles.settingSep} />

          <TouchableOpacity style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FF453A30' }]}>
                <Ionicons name="share-outline" size={18} color={COLORS.danger} />
              </View>
              <Text style={styles.settingLabel}>Share App</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>MyGym2 v1.0.0</Text>
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 16, paddingBottom: 32 },
  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 36, fontWeight: '700', color: COLORS.text },
  name: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  memberSince: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  editBtn: { marginTop: 12, borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 8 },
  editBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: COLORS.card, borderRadius: 16, padding: 16, alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: '700', color: COLORS.primary },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  settingsCard: { backgroundColor: COLORS.card, borderRadius: 18, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { fontSize: 15, fontWeight: '500', color: COLORS.text },
  settingSep: { height: 1, backgroundColor: COLORS.border, marginHorizontal: 16 },
  unitToggle: { flexDirection: 'row', backgroundColor: COLORS.card2, borderRadius: 8, overflow: 'hidden' },
  unitBtn: { paddingHorizontal: 14, paddingVertical: 6 },
  unitBtnActive: { backgroundColor: COLORS.primary },
  unitBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  unitBtnTextActive: { color: COLORS.text },
  version: { textAlign: 'center', fontSize: 12, color: COLORS.border, marginTop: 24 },
});
