import React from 'react';
import { View, Text, FlatList, Image, Pressable, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { GradientButton } from '@/components/ui/GradientButton';
import { DeliveryCodeCard } from '@/components/order/DeliveryCodeCard';
import { PriceTag } from '@/components/product/PriceTag';
import { createOrder } from '@/services/orderService';
import { updatePaymentStatus } from '@/services/orderService';
import {
  createWaveSession,
  createOrangeMoneySession,
  openPaymentAndWait,
} from '@/services/paymentService';
import { formatCurrency } from '@/utils/formatCurrency';
import { PALETTE, RADIUS } from '@/constants/colors';
import type { PaymentMethod } from '@/types';

const METHODS: { value: PaymentMethod; labelKey: string; icon: string }[] = [
  { value: 'wave', labelKey: 'cart.wave', icon: 'water-outline' },
  { value: 'orange_money', labelKey: 'cart.orangeMoney', icon: 'phone-portrait-outline' },
  { value: 'cash', labelKey: 'cart.cash', icon: 'cash-outline' },
];

export default function CartScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const { items, remove, setQuantity, clear, total } = useCart();

  const [promoCode, setPromoCode] = React.useState('');
  const [address, setAddress] = React.useState('');
  const [method, setMethod] = React.useState<PaymentMethod>('wave');
  const [loading, setLoading] = React.useState(false);
  const [deliveryCodes, setDeliveryCodes] = React.useState<string[]>([]);

  const checkout = async (): Promise<void> => {
    if (!user || items.length === 0) return;
    setLoading(true);
    try {
      // Paiement mobile d'abord (un seul paiement pour le total)
      if (method !== 'cash') {
        const session =
          method === 'wave' ? await createWaveSession(total) : await createOrangeMoneySession(total);
        const paid = await openPaymentAndWait(session);
        if (!paid) {
          Alert.alert(t('common.error'), 'Paiement non confirmé');
          setLoading(false);
          return;
        }
      }

      // Une commande par produit (le schéma orders est mono-produit)
      const codes: string[] = [];
      for (const item of items) {
        const order = await createOrder({
          buyer_id: user.id,
          product_id: item.product.id,
          quantity: item.quantity,
          payment_method: method,
          promo_code: promoCode.trim() || undefined,
          address_dropoff: address.trim() || undefined,
        });
        if (method !== 'cash') {
          await updatePaymentStatus(order.id, 'succeeded');
        }
        if (order.delivery_code) codes.push(order.delivery_code);
      }

      setDeliveryCodes(codes);
      clear();
    } catch (e) {
      Alert.alert(t('common.error'), e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  if (deliveryCodes.length > 0) {
    return (
      <ScrollView contentContainerStyle={styles.successWrap}>
        <Ionicons name="checkmark-circle" size={64} color={PALETTE.success} />
        <Text style={[styles.successTitle, { color: colors.text }]}>{t('cart.orderSuccess')}</Text>
        <Text style={[styles.successInfo, { color: colors.textSecondary }]}>{t('cart.deliveryCodeInfo')}</Text>
        {deliveryCodes.map((code) => (
          <DeliveryCodeCard key={code} code={code} />
        ))}
        <GradientButton title="OK" onPress={() => setDeliveryCodes([])} />
      </ScrollView>
    );
  }

  if (items.length === 0) {
    return <EmptyState icon="cart-outline" message={t('cart.empty')} />;
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.product.id}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => (
        <View style={[styles.itemCard, { backgroundColor: colors.surface }]}>
          {item.product.images?.[0] ? (
            <Image source={{ uri: item.product.images[0] }} style={styles.itemImage} />
          ) : (
            <View style={[styles.itemImage, styles.itemPlaceholder, { backgroundColor: colors.background }]}>
              <Ionicons name="image-outline" size={22} color={colors.textSecondary} />
            </View>
          )}
          <View style={styles.itemBody}>
            <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={2}>
              {item.product.title}
            </Text>
            <PriceTag amount={item.product.price * item.quantity} size={14} />
            <View style={styles.qtyRow}>
              <Pressable
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() => setQuantity(item.product.id, item.quantity - 1)}
              >
                <Ionicons name="remove" size={16} color={colors.text} />
              </Pressable>
              <Text style={[styles.qty, { color: colors.text }]}>{item.quantity}</Text>
              <Pressable
                style={[styles.qtyBtn, { borderColor: colors.border }]}
                onPress={() =>
                  item.quantity < item.product.stock && setQuantity(item.product.id, item.quantity + 1)
                }
              >
                <Ionicons name="add" size={16} color={colors.text} />
              </Pressable>
            </View>
          </View>
          <Pressable onPress={() => remove(item.product.id)}>
            <Ionicons name="trash-outline" size={20} color={colors.error} />
          </Pressable>
        </View>
      )}
      ListFooterComponent={
        <View style={styles.footer}>
          <Input
            label={t('cart.promoCode')}
            placeholder={t('cart.promoPlaceholder')}
            value={promoCode}
            onChangeText={setPromoCode}
            autoCapitalize="characters"
          />
          <Input label={t('delivery.dropoff')} value={address} onChangeText={setAddress} />

          <Text style={[styles.methodLabel, { color: colors.textSecondary }]}>{t('cart.paymentMethod')}</Text>
          {METHODS.map((m) => (
            <Pressable
              key={m.value}
              onPress={() => setMethod(m.value)}
              style={[
                styles.methodRow,
                {
                  backgroundColor: colors.surface,
                  borderColor: method === m.value ? PALETTE.gold : colors.border,
                },
              ]}
            >
              <Ionicons
                name={m.icon as keyof typeof Ionicons.glyphMap}
                size={20}
                color={method === m.value ? PALETTE.gold : colors.textSecondary}
              />
              <Text style={[styles.methodText, { color: colors.text }]}>{t(m.labelKey)}</Text>
              {method === m.value ? <Ionicons name="checkmark-circle" size={20} color={PALETTE.gold} /> : null}
            </Pressable>
          ))}

          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>{t('cart.total')}</Text>
            <Text style={[styles.totalValue, { color: PALETTE.gold }]}>{formatCurrency(total)}</Text>
          </View>

          <GradientButton title={t('cart.checkout')} onPress={() => void checkout()} loading={loading} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADIUS.card,
    padding: 12,
  },
  itemImage: { width: 64, height: 64, borderRadius: RADIUS.standard },
  itemPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  itemBody: { flex: 1, gap: 4 },
  itemTitle: { fontFamily: 'Inter-Medium', fontSize: 13 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  qtyBtn: { borderWidth: 1, borderRadius: 8, padding: 4 },
  qty: { fontFamily: 'Inter-SemiBold', fontSize: 14 },
  footer: { gap: 12, marginTop: 12 },
  methodLabel: { fontFamily: 'Inter-Medium', fontSize: 13 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderRadius: RADIUS.standard,
    padding: 14,
  },
  methodText: { flex: 1, fontFamily: 'Inter-Medium', fontSize: 14 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 8 },
  totalLabel: { fontFamily: 'Inter-SemiBold', fontSize: 17 },
  totalValue: { fontFamily: 'Inter-Bold', fontSize: 18 },
  successWrap: { flexGrow: 1, alignItems: 'stretch', justifyContent: 'center', padding: 24, gap: 16 },
  successTitle: { fontFamily: 'Inter-Bold', fontSize: 22, textAlign: 'center' },
  successInfo: { fontFamily: 'Inter-Regular', fontSize: 14, textAlign: 'center' },
});
