import React from 'react';
import { View, Text, FlatList, Pressable, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchDeliveries, assignDeliverer } from '@/services/deliveryService';
import { fetchUsers } from '@/services/userService';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { Delivery, DeliveryStatus, User } from '@/types';

const STATUS_COLORS: Record<DeliveryStatus, string> = {
  assigned: PALETTE.warning,
  in_progress: PALETTE.gold,
  delivered: PALETTE.success,
  failed: PALETTE.error,
};

export default function ManagerDeliveries(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [deliveries, setDeliveries] = React.useState<Delivery[]>([]);
  const [deliverers, setDeliverers] = React.useState<User[]>([]);
  const [assigning, setAssigning] = React.useState<Delivery | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [dels, users] = await Promise.all([fetchDeliveries(), fetchUsers({ role: 'deliverer' })]);
      setDeliveries(dels);
      setDeliverers(users.filter((u) => u.is_active));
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

  const assign = async (delivererId: string): Promise<void> => {
    if (!assigning) return;
    await assignDeliverer(assigning.id, delivererId);
    setAssigning(null);
    void load();
  };

  return (
    <>
      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={<EmptyState icon="bicycle-outline" message={t('common.empty')} />}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.surface }]}>
            <View style={styles.topRow}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {item.order?.product?.title ?? `#${item.id.slice(0, 8)}`}
              </Text>
              <Badge label={t(`delivery.status_${item.status}`)} color={STATUS_COLORS[item.status]} />
            </View>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {item.deliverer ? item.deliverer.full_name : '—'}
            </Text>
            {!item.deliverer && item.status !== 'delivered' ? (
              <Pressable style={[styles.assignBtn, { borderColor: PALETTE.gold }]} onPress={() => setAssigning(item)}>
                <Ionicons name="person-add-outline" size={16} color={PALETTE.gold} />
                <Text style={[styles.assignText, { color: PALETTE.gold }]}>{t('delivery.assign')}</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />

      <Modal visible={!!assigning} transparent animationType="slide" onRequestClose={() => setAssigning(null)}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>{t('delivery.assign')}</Text>
            <FlatList
              data={deliverers}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<EmptyState icon="people-outline" message={t('common.empty')} />}
              renderItem={({ item }) => (
                <Pressable style={[styles.delivererRow, { borderBottomColor: colors.border }]} onPress={() => void assign(item.id)}>
                  <Avatar name={item.full_name} uri={item.avatar_url} size={38} />
                  <Text style={[styles.delivererName, { color: colors.text }]}>{item.full_name}</Text>
                </Pressable>
              )}
            />
            <Pressable onPress={() => setAssigning(null)}>
              <Text style={[styles.cancel, { color: colors.textSecondary }]}>{t('common.cancel')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10, flexGrow: 1 },
  card: { borderRadius: RADIUS.card, padding: 16, gap: 8 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { flex: 1, fontFamily: 'Inter-SemiBold', fontSize: 15 },
  meta: { fontFamily: 'Inter-Regular', fontSize: 13 },
  assignBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADIUS.standard,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  assignText: { fontFamily: 'Inter-Medium', fontSize: 13 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '70%', gap: 10 },
  sheetTitle: { fontFamily: 'Inter-SemiBold', fontSize: 17 },
  delivererRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  delivererName: { fontFamily: 'Inter-Medium', fontSize: 15 },
  cancel: { fontFamily: 'Inter-Medium', fontSize: 14, textAlign: 'center', paddingVertical: 10 },
});
