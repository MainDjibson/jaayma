import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { PALETTE } from '@/constants/colors';

export function ThemeToggle(): React.JSX.Element {
  const { colors, isDark, toggle } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={PALETTE.gold} />
      <Text style={[styles.label, { color: colors.text }]}>{t('profile.darkMode')}</Text>
      <Switch
        value={isDark}
        onValueChange={toggle}
        trackColor={{ true: PALETTE.gold, false: colors.border }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { flex: 1, fontFamily: 'Inter-Regular', fontSize: 15 },
});
