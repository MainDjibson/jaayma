import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT, RADIUS } from '@/constants/colors';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  children: React.ReactNode;
  /** 'fill' = fond dégradé, 'border' = bordure dégradée */
  variant?: 'fill' | 'border';
  style?: ViewStyle;
}

export function GradientCard({ children, variant = 'fill', style }: Props): React.JSX.Element {
  const { colors, isDark } = useTheme();

  if (variant === 'border') {
    return (
      <LinearGradient
        colors={GRADIENT.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.borderWrap, style]}
      >
        <View style={[styles.inner, { backgroundColor: colors.surface }]}>{children}</View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={GRADIENT.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.fill, !isDark && styles.shadow, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { borderRadius: RADIUS.card, padding: 20 },
  borderWrap: { borderRadius: RADIUS.card, padding: 2 },
  inner: { borderRadius: RADIUS.card - 2, padding: 18 },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});
