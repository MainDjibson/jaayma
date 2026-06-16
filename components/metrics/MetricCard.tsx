import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { GRADIENT, RADIUS } from '@/constants/colors';

interface Props {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export function MetricCard({ label, value, icon }: Props): React.JSX.Element {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface }, !isDark && styles.shadow]}>
      {/* Accent bar dégradé en haut */}
      <LinearGradient
        colors={GRADIENT.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.accentBar}
      />
      <View style={styles.body}>
        <LinearGradient
          colors={GRADIENT.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconWrap}
        >
          <Ionicons name={icon} size={18} color="#FFFFFF" />
        </LinearGradient>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: RADIUS.card, overflow: 'hidden', minWidth: '40%' },
  shadow: {
    shadowColor: '#1B4332',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  accentBar: { height: 4, width: '100%' },
  body: { padding: 16, gap: 6 },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: 'Inter-Bold', fontSize: 22 },
  label: { fontFamily: 'Inter-Regular', fontSize: 12 },
});
