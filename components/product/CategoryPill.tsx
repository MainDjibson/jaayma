import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { PALETTE } from '@/constants/colors';

interface Props {
  label: string;
  icon?: string;
  active: boolean;
  onPress: () => void;
}

export function CategoryPill({ label, icon, active, onPress }: Props): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.pill,
        {
          backgroundColor: active ? PALETTE.green : colors.surface,
          borderColor: active ? PALETTE.green : colors.border,
        },
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon as keyof typeof Ionicons.glyphMap}
          size={14}
          color={active ? '#FFFFFF' : colors.textSecondary}
        />
      ) : null}
      <Text style={[styles.text, { color: active ? '#FFFFFF' : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  text: { fontFamily: 'Inter-Medium', fontSize: 13 },
});
