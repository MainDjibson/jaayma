import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { OrderCard } from '@/components/order/OrderCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchOrders } from '@/services/orderService';
import type { Order } from '@/types';

export default function SellerOrders(): React.JSX.Element {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      setOrders(await fetchOrders({ sellerId: user.id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, t]);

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
      ListEmptyComponent={<EmptyState icon="receipt-outline" message={t('common.empty')} />}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void load();
      }}
      renderItem={({ item }) => <OrderCard order={item} showBuyer />}
    />
  );
}

const styles = StyleSheet.create({ content: { padding: 16, flexGrow: 1 } });
