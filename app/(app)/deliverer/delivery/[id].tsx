import React from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchDelivery } from '@/services/deliveryService';
import { confirmDelivery } from '@/services/orderService';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { Delivery } from '@/types';

export default function DeliveryDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();

  const [delivery, setDelivery] = React.useState<Delivery | null>(null);
  const [code, setCode] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [confirming, setConfirming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!id) return;
    setError(null);
    try {
      setDelivery(await fetchDelivery(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error || !delivery) return <ErrorState message={error ?? undefined} onRetry={() => void load()} />;

  const confirm = async (): Promise<void> => {
    if (code.trim().length !== 6) {
      Alert.alert(t('common.error'), t('delivery.enterCode'));
      return;
    }
    setConfirming(true);
    try {
      await confirmDelivery(code, user?.id);
      Alert.alert('✓', t('delivery.codeConfirmed'));
      router.back();
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setConfirming(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.product, { color: colors.text }]}>
          {delivery.order?.product?.title ?? '—'}
        </Text>
        {delivery.order?.buyer ? (
          <View style={styles.row}>
            <Ionicons name="person-outline" size={16} color={PALETTE.gold} />
            <Text style={[styles.info, { color: colors.textSecondary }]}>
              {delivery.order.buyer.full_name} {delivery.order.buyer.phone ? `· ${delivery.order.buyer.phone}` : ''}
            </Text>
          </View>
        ) : null}
        {delivery.address_pickup ? (
          <View style={styles.row}>
            <Ionicons name="arrow-up-circle-outline" size={16} color={PALETTE.gold} />
            <Text style={[styles.info, { color: colors.textSecondary }]}>
              {t('delivery.pickup')}: {delivery.address_pickup}
            </Text>
          </View>
        ) : null}
        {delivery.address_dropoff ? (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color={PALETTE.gold} />
            <Text style={[styles.info, { color: colors.textSecondary }]}>
              {t('delivery.dropoff')}: {delivery.address_dropoff}
            </Text>
          </View>
        ) : null}
      </View>

      {delivery.status !== 'delivered' ? (
        <View style={styles.confirmWrap}>
          <Input
            label={t('delivery.enterCode')}
            value={code}
            onChangeText={(v) => setCode(v.toUpperCase())}
            autoCapitalize="characters"
            maxLength={6}
            style={styles.codeInput}
          />
          <GradientButton title={t('delivery.confirmDelivery')} onPress={() => void confirm()} loading={confirming} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  card: { borderRadius: RADIUS.card, padding: 18, gap: 10 },
  product: { fontFamily: 'Inter-Bold', fontSize: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  info: { fontFamily: 'Inter-Regular', fontSize: 13, flex: 1 },
  confirmWrap: { gap: 14 },
  codeInput: { textAlign: 'center', fontSize: 22, letterSpacing: 6, fontFamily: 'Inter-Bold' },
});
