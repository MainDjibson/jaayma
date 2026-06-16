import React from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ProductForm } from '@/components/product/ProductForm';
import { fetchProduct, updateProduct } from '@/services/productService';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorState } from '@/components/ui/ErrorState';
import type { Product } from '@/types';

export default function EditProductScreen(): React.JSX.Element {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = React.useState<Product | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!id) return;
    fetchProduct(id)
      .then(setProduct)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  if (error) return <ErrorState message={error} />;
  if (!product) return <LoadingSpinner />;

  return (
    <ProductForm
      initial={product}
      onSubmit={async (input) => {
        await updateProduct(product.id, input);
        router.back();
      }}
    />
  );
}
