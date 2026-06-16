import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GradientCard } from '@/components/ui/GradientCard';
import { useTranslation } from '@/hooks/useTranslation';

export function DeliveryCodeCard({ code }: { code: string }): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <GradientCard>
      <Text style={styles.label}>{t('orders.deliveryCode')}</Text>
      <View style={styles.codeRow}>
        {code.split('').map((char, i) => (
          <View key={`${char}-${i}`} style={styles.charBox}>
            <Text style={styles.char}>{char}</Text>
          </View>
        ))}
      </View>
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  label: { color: '#F0EDD4', fontFamily: 'Inter-Medium', fontSize: 13, marginBottom: 12 },
  codeRow: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
  charBox: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10,
    width: 42,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  char: { color: '#FFFFFF', fontFamily: 'Inter-Bold', fontSize: 24 },
});
