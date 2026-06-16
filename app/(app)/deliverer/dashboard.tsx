import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchDeliveries } from '@/services/deliveryService';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { Delivery, DeliveryStatus } from '@/types';

const STATUS_COLORS: Record<DeliveryStatus, string> = {
  assigned: PALETTE.warning,
  in_progress: PALETTE.gold,
  delivered: PALETTE.success,
  failed: PALETTE.error,
};

export default function DelivererDashboard(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const [deliveries, setDeliveries] = React.useState<Delivery[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      setDeliveries(await fetchDeliveries({ delivererId: user.id }));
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
      data={deliveries}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListEmptyComponent={<EmptyState icon="bicycle-outline" message={t('common.empty')} />}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void load();
      }}
      renderItem={({ item }) => (
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface }]}
          onPress={() => router.push(`/(app)/deliverer/delivery/${item.id}` as never)}
        >
          <View style={styles.topRow}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {item.order?.product?.title ?? `#${item.id.slice(0, 8)}`}
            </Text>
            <Badge label={t(`delivery.status_${item.status}`)} color={STATUS_COLORS[item.status]} />
          </View>
          {item.address_dropoff ? (
            <View style={styles.addrRow}>
              <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
              <Text style={[styles.addr, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.address_dropoff}
              </Text>
            </View>
          ) : null}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, flexGrow: 1 },
  card: { borderRadius: RADIUS.card, padding: 16, gap: 8 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: 'Inter-SemiBold', fontSize: 15 },
  addrRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addr: { fontFamily: 'Inter-Regular', fontSize: 13 },
});
