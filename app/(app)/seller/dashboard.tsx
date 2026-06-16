import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { MetricCard } from '@/components/metrics/MetricCard';
import { SimpleChart, type ChartPoint } from '@/components/metrics/SimpleChart';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchOrders } from '@/services/orderService';
import { fetchProducts } from '@/services/productService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Order } from '@/types';

export default function SellerDashboard(): React.JSX.Element {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [productCount, setProductCount] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      const [ords, prods] = await Promise.all([
        fetchOrders({ sellerId: user.id }),
        fetchProducts({ sellerId: user.id }),
      ]);
      setOrders(ords);
      setProductCount(prods.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const delivered = orders.filter((o) => o.status === 'delivered');
  const revenue = delivered.reduce(
    (sum, o) => sum + (o.total_price - (o.platform_fee ?? 0) - (o.influencer_fee ?? 0)),
    0,
  );

  // Ventes par jour (7 derniers jours)
  const days: ChartPoint[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const value = orders.filter((o) => o.created_at.slice(0, 10) === key).length;
    return { label: d.toLocaleDateString(undefined, { weekday: 'short' }), value };
  });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.orders')} value={String(orders.length)} icon="receipt-outline" />
        <MetricCard label={t('dashboard.sales')} value={String(delivered.length)} icon="checkmark-done-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label={t('dashboard.revenue')} value={formatCurrency(revenue)} icon="cash-outline" />
        <MetricCard label={t('dashboard.products')} value={String(productCount)} icon="pricetags-outline" />
      </View>
      <SimpleChart data={days} title={t('dashboard.orders')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
