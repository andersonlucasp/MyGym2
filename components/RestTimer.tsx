import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../constants/colors';

interface RestTimerProps {
  visible: boolean;
  duration?: number;
  onComplete: () => void;
  onSkip: () => void;
}

export default function RestTimer({ visible, duration = 60, onComplete, onSkip }: RestTimerProps) {
  const [seconds, setSeconds] = useState(duration);
  const [extra, setExtra] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  const total = duration + extra;
  const pct = seconds / total;

  useEffect(() => {
    if (visible) {
      setSeconds(duration);
      setExtra(0);
    }
  }, [visible, duration]);

  useEffect(() => {
    if (!visible) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          Animated.sequence([
            Animated.timing(pulse, { toValue: 1.3, duration: 200, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]).start();
          setTimeout(onComplete, 400);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [visible, onComplete]);

  const handleAdd30 = useCallback(() => {
    setExtra(prev => prev + 30);
    setSeconds(prev => prev + 30);
  }, []);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

  const size = 200;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <Modal transparent animationType="fade" visible={visible} statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>Rest Time</Text>

          <Animated.View style={[styles.ringWrap, { transform: [{ scale: pulse }] }]}>
            <Text style={styles.time}>{timeStr}</Text>
          </Animated.View>

          {/* Visual progress arc using border trick */}
          <View style={styles.progressRing}>
            <View style={[
              styles.progressFill,
              { borderColor: pct > 0.5 ? COLORS.primary : COLORS.danger }
            ]} />
            <View style={styles.progressInner}>
              <Text style={styles.progressTime}>{timeStr}</Text>
              <Text style={styles.progressLabel}>rest</Text>
            </View>
          </View>

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
              <Text style={styles.skipBtnText}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd30}>
              <Text style={styles.addBtnText}>+30s</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: COLORS.card, borderRadius: 24, padding: 32, width: 300, alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.textSecondary, marginBottom: 24 },
  ringWrap: { marginBottom: 8 },
  time: { fontSize: 64, fontWeight: '700', color: COLORS.text, fontVariant: ['tabular-nums'] },
  progressRing: { width: 160, height: 160, borderRadius: 80, borderWidth: 10, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  progressFill: { position: 'absolute', width: 160, height: 160, borderRadius: 80, borderWidth: 10, borderColor: COLORS.primary },
  progressInner: { alignItems: 'center' },
  progressTime: { fontSize: 36, fontWeight: '700', color: COLORS.text },
  progressLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  btnRow: { flexDirection: 'row', gap: 12 },
  skipBtn: { flex: 1, backgroundColor: COLORS.card2, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  skipBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.textSecondary },
  addBtn: { flex: 1, backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  addBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.text },
});
