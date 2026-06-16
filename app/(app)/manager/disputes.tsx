import React from 'react';
import { FlatList, StyleSheet, Alert } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { OrderCard } from '@/components/order/OrderCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchOrders, updateOrderStatus } from '@/services/orderService';
import type { Order } from '@/types';

export default function ManagerDisputes(): React.JSX.Element {
  const { t } = useTranslation();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      setOrders(await fetchOrders({ status: 'disputed' }));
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

  const resolve = (order: Order): void => {
    Alert.alert(t('dashboard.disputes'), order.product?.title ?? order.id, [
      { text: t('orders.status_cancelled'), onPress: () => void updateOrderStatus(order.id, 'cancelled').then(load) },
      { text: t('orders.status_confirmed'), onPress: () => void updateOrderStatus(order.id, 'confirmed').then(load) },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListEmptyComponent={<EmptyState icon="shield-checkmark-outline" message={t('common.empty')} />}
      renderItem={({ item }) => <OrderCard order={item} showBuyer onPress={() => resolve(item)} />}
    />
  );
}

const styles = StyleSheet.create({ content: { padding: 16, flexGrow: 1 } });
