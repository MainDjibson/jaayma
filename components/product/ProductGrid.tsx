import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ProductCard } from './ProductCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTranslation } from '@/hooks/useTranslation';
import type { Product } from '@/types';

interface Props {
  products: Product[];
  refreshing?: boolean;
  onRefresh?: () => void;
  header?: React.ReactElement;
}

export function ProductGrid({ products, refreshing, onRefresh, header }: Props): React.JSX.Element {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <FlatList
      data={products}
      numColumns={2}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyState icon="storefront-outline" message={t('home.noProducts')} />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => (
        <ProductCard product={item} onPress={() => router.push(`/(app)/product/${item.id}` as never)} />
      )}
    />
  );
}

const styles = StyleSheet.create({ content: { padding: 8, flexGrow: 1 } });
