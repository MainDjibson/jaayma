import React from 'react';
import { Share } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';
import { ProductGrid } from '@/components/product/ProductGrid';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import { GradientButton } from '@/components/ui/GradientButton';
import { fetchProducts } from '@/services/productService';
import { fetchMyPromoCode } from '@/services/promoService';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Product } from '@/types';

export default function InfluencerCatalog(): React.JSX.Element {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [code, setCode] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const [prods, promo] = await Promise.all([
        fetchProducts(),
        user ? fetchMyPromoCode(user.id) : Promise.resolve(null),
      ]);
      setProducts(prods);
      setCode(promo?.code ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  React.useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  const shareCatalog = (): void => {
    const top = products
      .slice(0, 5)
      .map((p) => `• ${p.title} — ${formatCurrency(p.price)}`)
      .join('\n');
    void Share.share({
      message: `🛒 Découvre JAAYMA !\n${top}\n${code ? `Code promo : ${code}` : ''}`,
    });
  };

  return (
    <ProductGrid
      products={products}
      header={<GradientButton title={t('influencer.share')} onPress={shareCatalog} style={{ margin: 8 }} />}
    />
  );
}
