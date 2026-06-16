import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { MetricCard } from '@/components/metrics/MetricCard';
import { SimpleChart, type ChartPoint } from '@/components/metrics/SimpleChart';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchOrders } from '@/services/orderService';
import { fetchUsers } from '@/services/userService';
import { fetchProducts } from '@/services/productService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Order } from '@/types';

export default function AdminDashboard(): React.JSX.Element {
  const { t } = useTranslation();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [userCount, setUserCount] = React.useState(0);
  const [productCount, setProductCount] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [ords, users, prods] = await Promise.all([fetchOrders(), fetchUsers(), fetchProducts()]);
      setOrders(ords);
      setUserCount(users.length);
      setProductCount(prods.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const delivered = orders.filter((o) => o.status === 'delivered');
  const gmv = delivered.reduce((s, o) => s + Number(o.total_price), 0);
  const fees = delivered.reduce((s, o) => s + Number(o.platform_fee ?? 0), 0);

  const months: ChartPoint[] = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    const value = orders
      .filter((o) => o.created_at.slice(0, 7) === key && o.status === 'delivered')
      .reduce((s, o) => s + Number(o.platform_fee ?? 0), 0);
    return { label: d.toLocaleDateString(undefined, { month: 'short' }), value };
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <MetricCard label="GMV" value={formatCurrency(gmv)} icon="trending-up-outline" />
        <MetricCard label={t('dashboard.revenue')} value={formatCurrency(fees)} icon="cash-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.orders')} value={String(orders.length)} icon="receipt-outline" />
        <MetricCard label={t('dashboard.users')} value={String(userCount)} icon="people-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.products')} value={String(productCount)} icon="pricetags-outline" />
        <MetricCard
          label={t('dashboard.disputes')}
          value={String(orders.filter((o) => o.status === 'disputed').length)}
          icon="alert-circle-outline"
        />
      </View>
      <SimpleChart data={months} title={`${t('dashboard.revenue')} (6 mois)`} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
