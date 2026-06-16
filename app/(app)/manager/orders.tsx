import React from 'react';
import { ScrollView, FlatList, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { OrderCard } from '@/components/order/OrderCard';
import { CategoryPill } from '@/components/product/CategoryPill';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchOrders } from '@/services/orderService';
import type { Order, OrderStatus } from '@/types';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'delivering', 'delivered', 'cancelled', 'disputed'];

export default function ManagerOrders(): React.JSX.Element {
  const { t } = useTranslation();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [status, setStatus] = React.useState<OrderStatus | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setOrders(await fetchOrders({ status: status ?? undefined }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [status, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pills}>
          <CategoryPill label={t('common.all')} active={status === null} onPress={() => setStatus(null)} />
          {STATUSES.map((s) => (
            <CategoryPill
              key={s}
              label={t(`orders.status_${s}`)}
              active={status === s}
              onPress={() => setStatus(s)}
            />
          ))}
        </ScrollView>
      }
      ListEmptyComponent={<EmptyState icon="receipt-outline" message={t('common.empty')} />}
      renderItem={({ item }) => <OrderCard order={item} showBuyer />}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, flexGrow: 1 },
  pills: { flexGrow: 0, marginBottom: 14 },
});
