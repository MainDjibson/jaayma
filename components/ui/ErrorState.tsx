import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { GradientButton } from './GradientButton';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={56} color={colors.error} />
      <Text style={[styles.text, { color: colors.text }]}>{message ?? t('common.error')}</Text>
      {onRetry ? <GradientButton title={t('common.retry')} onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  text: { fontFamily: 'Inter-Regular', fontSize: 15, textAlign: 'center' },
  btn: { minWidth: 160 },
});
