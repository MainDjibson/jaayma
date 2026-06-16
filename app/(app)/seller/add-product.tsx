import React from 'react';
import { useRouter } from 'expo-router';
import { ProductForm } from '@/components/product/ProductForm';
import { createProduct } from '@/services/productService';

export default function AddProductScreen(): React.JSX.Element {
  const router = useRouter();
  return (
    <ProductForm
      onSubmit={async (input) => {
        await createProduct(input);
        router.back();
      }}
    />
  );
}
