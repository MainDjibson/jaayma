import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { RADIUS } from '@/constants/colors';
import { formatCurrency } from '@/utils/formatCurrency';
import { StatusBadge } from './StatusBadge';
import type { Order } from '@/types';

interface Props {
  order: Order;
  onPress?: () => void;
  showBuyer?: boolean;
}

export function OrderCard({ order, onPress, showBuyer }: Props): React.JSX.Element {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.surface }, !isDark && styles.shadow]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {order.product?.title ?? '—'}
        </Text>
        <StatusBadge status={order.status} />
      </View>
      <Text style={[styles.meta, { color: colors.textSecondary }]}>
        {t('orders.quantity')}: {order.quantity} · {formatCurrency(order.total_price)}
      </Text>
      {showBuyer && order.buyer ? (
        <Text style={[styles.meta, { color: colors.textSecondary }]}>{order.buyer.full_name}</Text>
      ) : null}
      <Text style={[styles.date, { color: colors.textSecondary }]}>
        {new Date(order.created_at).toLocaleDateString()}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RADIUS.card, padding: 16, marginBottom: 10, gap: 6 },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: 'Inter-SemiBold', fontSize: 15 },
  meta: { fontFamily: 'Inter-Regular', fontSize: 13 },
  date: { fontFamily: 'Inter-Regular', fontSize: 11 },
});
