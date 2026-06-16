import React from 'react';
import { Text, Pressable, StyleSheet, ActivityIndicator, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT, RADIUS } from '@/constants/colors';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function GradientButton({ title, onPress, loading, disabled, style }: Props): React.JSX.Element {
  const inactive = disabled || loading;
  return (
    <Pressable onPress={onPress} disabled={inactive} style={[{ opacity: inactive ? 0.6 : 1 }, style]}>
      <LinearGradient
        colors={GRADIENT.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.text}>{title}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: RADIUS.standard,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: '#FFFFFF', fontFamily: 'Inter-SemiBold', fontSize: 16 },
});
