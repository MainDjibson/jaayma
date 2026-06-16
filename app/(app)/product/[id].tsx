import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { PriceTag } from '@/components/product/PriceTag';
import { fetchProduct } from '@/services/productService';
import type { Product } from '@/types';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { role } = useAuth();
  const { add } = useCart();
  const router = useRouter();

  const [product, setProduct] = React.useState<Product | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    if (!id) return;
    setError(null);
    try {
      setProduct(await fetchProduct(id));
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
  if (error || !product) return <ErrorState message={error ?? undefined} onRetry={() => void load()} />;

  const inStock = product.stock > 0;

  return (
    <View style={styles.flex}>
      <ScrollView>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {(product.images?.length ? product.images : [null]).map((img, i) =>
            img ? (
              <Image key={img} source={{ uri: img }} style={styles.image} />
            ) : (
              <View key={`ph-${i}`} style={[styles.image, styles.placeholder, { backgroundColor: colors.surface }]}>
                <Ionicons name="image-outline" size={48} color={colors.textSecondary} />
              </View>
            ),
          )}
        </ScrollView>

        <View style={styles.body}>
          <Text style={[styles.title, { color: colors.text }]}>{product.title}</Text>
          <PriceTag amount={product.price} size={24} />
          <Text style={[styles.stock, { color: inStock ? colors.success : colors.error }]}>
            {inStock ? `${t('product.stock')}: ${product.stock}` : t('product.outOfStock')}
          </Text>

          {product.seller ? (
            <View style={styles.sellerRow}>
              <Avatar name={product.seller.full_name} uri={product.seller.avatar_url} size={36} />
              <View>
                <Text style={[styles.sellerLabel, { color: colors.textSecondary }]}>{t('product.seller')}</Text>
                <Text style={[styles.sellerName, { color: colors.text }]}>{product.seller.full_name}</Text>
              </View>
            </View>
          ) : null}

          {product.description ? (
            <>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('product.description')}</Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>{product.description}</Text>
            </>
          ) : null}
        </View>
      </ScrollView>

      {role === 'buyer' && inStock ? (
        <View style={styles.footer}>
          <GradientButton
            title={t('product.addToCart')}
            onPress={() => {
              add(product);
              router.push('/(app)/cart' as never);
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  image: { width, height: 280 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 16, gap: 8 },
  title: { fontFamily: 'Inter-Bold', fontSize: 20 },
  stock: { fontFamily: 'Inter-Medium', fontSize: 13 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  sellerLabel: { fontFamily: 'Inter-Regular', fontSize: 11 },
  sellerName: { fontFamily: 'Inter-Medium', fontSize: 14 },
  sectionTitle: { fontFamily: 'Inter-SemiBold', fontSize: 16, marginTop: 12 },
  description: { fontFamily: 'Inter-Regular', fontSize: 14, lineHeight: 21 },
  footer: { padding: 16 },
});
