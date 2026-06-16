import { supabase } from './supabase';
import type { Category, Product } from '@/types';

export async function fetchProducts(opts?: {
  categoryId?: string;
  search?: string;
  sellerId?: string;
}): Promise<Product[]> {
  let query = supabase
    .from('products')
    .select('*, seller:users!products_seller_id_fkey(id, full_name, avatar_url), category:categories(*)')
    .order('created_at', { ascending: false });

  if (opts?.sellerId) query = query.eq('seller_id', opts.sellerId);
  else query = query.eq('is_active', true);
  if (opts?.categoryId) query = query.eq('category_id', opts.categoryId);
  if (opts?.search) query = query.ilike('title', `%${opts.search}%`);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Product[];
}

export async function fetchProduct(id: string): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .select('*, seller:users!products_seller_id_fkey(id, full_name, avatar_url), category:categories(*)')
    .eq('id', id)
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export interface ProductInput {
  seller_id: string;
  title: string;
  description: string | null;
  price: number;
  stock: number;
  category_id: string | null;
  images: string[];
  is_active?: boolean;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data, error } = await supabase.from('products').insert(input).select().single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<Product> {
  const { data, error } = await supabase.from('products').update(input).eq('id', id).select().single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').update({ is_active: false }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from('categories').select('*').order('name_fr');
  if (error) throw new Error(error.message);
  return (data ?? []) as Category[];
}

/** Upload une image produit sur le bucket `products` et renvoie l'URL publique */
export async function uploadProductImage(localUri: string, sellerId: string): Promise<string> {
  const ext = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const path = `${sellerId}/${Date.now()}.${ext}`;
  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const { error } = await supabase.storage.from('products').upload(path, arrayBuffer, {
    contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from('products').getPublicUrl(path);
  return data.publicUrl;
}
