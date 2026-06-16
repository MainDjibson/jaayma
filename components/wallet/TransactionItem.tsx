import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { formatCurrency } from '@/utils/formatCurrency';
import { PALETTE } from '@/constants/colors';
import type { Transaction } from '@/types';

const ICONS: Record<Transaction['type'], keyof typeof Ionicons.glyphMap> = {
  sale_credit: 'trending-up-outline',
  commission: 'gift-outline',
  withdrawal: 'arrow-down-circle-outline',
  refund: 'refresh-circle-outline',
};

export function TransactionItem({ transaction }: { transaction: Transaction }): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const positive = transaction.type === 'sale_credit' || transaction.type === 'commission';

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Ionicons name={ICONS[transaction.type]} size={22} color={positive ? PALETTE.success : colors.textSecondary} />
      <View style={styles.middle}>
        <Text style={[styles.type, { color: colors.text }]}>{t(`wallet.type_${transaction.type}`)}</Text>
        <Text style={[styles.desc, { color: colors.textSecondary }]} numberOfLines={1}>
          {transaction.description ?? new Date(transaction.created_at).toLocaleDateString()}
        </Text>
      </View>
      <Text style={[styles.amount, { color: positive ? PALETTE.success : colors.error }]}>
        {positive ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  middle: { flex: 1, gap: 2 },
  type: { fontFamily: 'Inter-Medium', fontSize: 14 },
  desc: { fontFamily: 'Inter-Regular', fontSize: 12 },
  amount: { fontFamily: 'Inter-SemiBold', fontSize: 14 },
});
