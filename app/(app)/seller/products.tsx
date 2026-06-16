import React from 'react';
import { View, Text, FlatList, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { GradientButton } from '@/components/ui/GradientButton';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PriceTag } from '@/components/product/PriceTag';
import { fetchProducts, deleteProduct } from '@/services/productService';
import { RADIUS } from '@/constants/colors';
import type { Product } from '@/types';

export default function SellerProducts(): React.JSX.Element {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();

  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [toDelete, setToDelete] = React.useState<Product | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!user) return;
    setError(null);
    try {
      setProducts(await fetchProducts({ sellerId: user.id }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  useFocusEffect(
    React.useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <View style={styles.flex}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListEmptyComponent={<EmptyState icon="pricetags-outline" message={t('common.empty')} />}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.surface, opacity: item.is_active ? 1 : 0.5 }]}>
            {item.images?.[0] ? (
              <Image source={{ uri: item.images[0] }} style={styles.image} />
            ) : (
              <View style={[styles.image, styles.placeholder, { backgroundColor: colors.background }]}>
                <Ionicons name="image-outline" size={20} color={colors.textSecondary} />
              </View>
            )}
            <View style={styles.body}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
              <PriceTag amount={item.price} size={13} />
              <Text style={[styles.stock, { color: colors.textSecondary }]}>
                {t('product.stock')}: {item.stock}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push({ pathname: '/(app)/seller/edit-product', params: { id: item.id } } as never)}
            >
              <Ionicons name="create-outline" size={20} color={colors.textSecondary} />
            </Pressable>
            <Pressable onPress={() => setToDelete(item)}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          </View>
        )}
      />
      <View style={styles.footer}>
        <GradientButton title={t('product.addProduct')} onPress={() => router.push('/(app)/seller/add-product' as never)} />
      </View>
      <ConfirmModal
        visible={!!toDelete}
        title={t('common.delete')}
        message={toDelete?.title}
        destructive
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) {
            void deleteProduct(toDelete.id).then(() => void load());
          }
          setToDelete(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, gap: 10, flexGrow: 1 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: RADIUS.card, padding: 12 },
  image: { width: 54, height: 54, borderRadius: RADIUS.standard },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
  title: { fontFamily: 'Inter-Medium', fontSize: 14 },
  stock: { fontFamily: 'Inter-Regular', fontSize: 12 },
  footer: { padding: 16 },
});
