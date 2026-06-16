import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { MetricCard } from '@/components/metrics/MetricCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchOrders } from '@/services/orderService';
import { fetchDeliveries } from '@/services/deliveryService';
import { fetchUsers } from '@/services/userService';
import { formatCurrency } from '@/utils/formatCurrency';

export default function ManagerDashboard(): React.JSX.Element {
  const { t } = useTranslation();
  const [metrics, setMetrics] = React.useState<{
    orders: number;
    revenue: number;
    deliveries: number;
    users: number;
    disputes: number;
  } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [orders, deliveries, users] = await Promise.all([
        fetchOrders(),
        fetchDeliveries(),
        fetchUsers(),
      ]);
      setMetrics({
        orders: orders.length,
        revenue: orders
          .filter((o) => o.status === 'delivered')
          .reduce((s, o) => s + Number(o.platform_fee ?? 0), 0),
        deliveries: deliveries.filter((d) => d.status !== 'delivered').length,
        users: users.length,
        disputes: orders.filter((o) => o.status === 'disputed').length,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    }
  }, [t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!metrics) return <LoadingSpinner />;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.orders')} value={String(metrics.orders)} icon="receipt-outline" />
        <MetricCard label={t('dashboard.revenue')} value={formatCurrency(metrics.revenue)} icon="cash-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.deliveries')} value={String(metrics.deliveries)} icon="bicycle-outline" />
        <MetricCard label={t('dashboard.users')} value={String(metrics.users)} icon="people-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.disputes')} value={String(metrics.disputes)} icon="alert-circle-outline" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
