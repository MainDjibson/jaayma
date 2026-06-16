import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { GradientCard } from '@/components/ui/GradientCard';
import { useTranslation } from '@/hooks/useTranslation';
import { formatCurrency } from '@/utils/formatCurrency';

export function BalanceCard({ balance }: { balance: number }): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <GradientCard>
      <Text style={styles.label}>{t('wallet.balance')}</Text>
      <Text style={styles.amount}>{formatCurrency(balance)}</Text>
    </GradientCard>
  );
}

const styles = StyleSheet.create({
  label: { color: '#F0EDD4', fontFamily: 'Inter-Medium', fontSize: 13 },
  amount: { color: '#FFFFFF', fontFamily: 'Inter-Bold', fontSize: 32, marginTop: 6 },
});
