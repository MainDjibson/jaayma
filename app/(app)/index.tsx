import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { useTranslation } from '@/hooks/useTranslation';
import { ProductGrid } from '@/components/product/ProductGrid';
import { CategoryPill } from '@/components/product/CategoryPill';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchProducts, fetchCategories } from '@/services/productService';
import type { Category, Product } from '@/types';

export default function HomeScreen(): React.JSX.Element {
  const { colors } = useTheme();
  const { t, lang } = useTranslation();

  const [products, setProducts] = React.useState<Product[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [categoryId, setCategoryId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [prods, cats] = await Promise.all([
        fetchProducts({ categoryId: categoryId ?? undefined, search: search || undefined }),
        fetchCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoryId, search, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const header = (
    <View style={styles.header}>
      <Text style={[styles.title, { color: colors.text }]}>{t('home.title')}</Text>
      <Input placeholder={t('common.search')} value={search} onChangeText={setSearch} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pills}>
        <CategoryPill label={t('common.all')} active={categoryId === null} onPress={() => setCategoryId(null)} />
        {categories.map((cat) => (
          <CategoryPill
            key={cat.id}
            label={lang === 'fr' ? cat.name_fr : cat.name_en}
            icon={cat.icon}
            active={categoryId === cat.id}
            onPress={() => setCategoryId(cat.id)}
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <ProductGrid
      products={products}
      header={header}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        void load();
      }}
    />
  );
}

const styles = StyleSheet.create({
  header: { padding: 8, gap: 12 },
  title: { fontFamily: 'Inter-Bold', fontSize: 22 },
  pills: { flexGrow: 0 },
});
