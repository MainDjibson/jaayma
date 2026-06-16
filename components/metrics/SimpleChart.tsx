import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/useTheme';
import { GRADIENT, RADIUS } from '@/constants/colors';

export interface ChartPoint {
  label: string;
  value: number;
}

/** Graphe en barres simple, sans dépendance externe */
export function SimpleChart({ data, title }: { data: ChartPoint[]; title?: string }): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }, !isDark && styles.shadow]}>
      {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
      <View style={styles.bars}>
        {data.map((point) => (
          <View key={point.label} style={styles.barWrap}>
            <LinearGradient
              colors={GRADIENT.primaryReverse}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={[styles.bar, { height: Math.max((point.value / max) * 120, 4) }]}
            />
            <Text style={[styles.barLabel, { color: colors.textSecondary }]} numberOfLines={1}>
              {point.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RADIUS.card, padding: 16 },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: { fontFamily: 'Inter-SemiBold', fontSize: 15, marginBottom: 14 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 150 },
  barWrap: { flex: 1, alignItems: 'center', gap: 4, justifyContent: 'flex-end' },
  bar: { width: '70%', borderRadius: 6 },
  barLabel: { fontFamily: 'Inter-Regular', fontSize: 10 },
});
