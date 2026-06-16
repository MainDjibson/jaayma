import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { MetricCard } from '@/components/metrics/MetricCard';
import { SimpleChart, type ChartPoint } from '@/components/metrics/SimpleChart';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchOrders } from '@/services/orderService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Order } from '@/types';

export default function AdminReports(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setOrders(await fetchOrders());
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
  const platformRevenue = delivered.reduce((s, o) => s + Number(o.platform_fee ?? 0), 0);
  const influencerTotal = delivered.reduce((s, o) => s + Number(o.influencer_fee ?? 0), 0);
  const sellerTotal = gmv - platformRevenue - influencerTotal;

  const byMethod: ChartPoint[] = (['wave', 'orange_money', 'cash'] as const).map((m) => ({
    label: m === 'orange_money' ? 'OM' : m,
    value: delivered.filter((o) => o.payment_method === m).length,
  }));

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.section, { color: colors.text }]}>{t('admin.reports')}</Text>
      <View style={styles.row}>
        <MetricCard label="GMV" value={formatCurrency(gmv)} icon="trending-up-outline" />
        <MetricCard label={t('dashboard.revenue')} value={formatCurrency(platformRevenue)} icon="business-outline" />
      </View>
      <View style={styles.row}>
        <MetricCard label="Vendeurs" value={formatCurrency(sellerTotal)} icon="storefront-outline" />
        <MetricCard label="Influenceurs" value={formatCurrency(influencerTotal)} icon="megaphone-outline" />
      </View>
      <SimpleChart data={byMethod} title={t('cart.paymentMethod')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  section: { fontFamily: 'Inter-Bold', fontSize: 18 },
  row: { flexDirection: 'row', gap: 12 },
});
