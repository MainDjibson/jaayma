import { supabase, callFunction } from './supabase';
import type { Order, PaymentMethod } from '@/types';

export interface CreateOrderParams {
  buyer_id: string;
  product_id: string;
  quantity: number;
  payment_method: PaymentMethod;
  promo_code?: string;
  address_dropoff?: string;
}

/** Crée la commande via l'Edge Function (delivery_code généré serveur) */
export async function createOrder(params: CreateOrderParams): Promise<Order> {
  const { order } = await callFunction<{ order: Order }>('process-order', {
    action: 'create',
    ...params,
  });
  return order;
}

export async function confirmDelivery(deliveryCode: string, delivererId?: string): Promise<void> {
  await callFunction<{ success: boolean }>('process-order', {
    action: 'confirm_delivery',
    delivery_code: deliveryCode,
    deliverer_id: delivererId,
  });
}

const ORDER_SELECT =
  '*, product:products(*), buyer:users!orders_buyer_id_fkey(id, full_name, phone), seller:users!orders_seller_id_fkey(id, full_name, phone)';

export async function fetchOrders(opts?: {
  buyerId?: string;
  sellerId?: string;
  status?: string;
}): Promise<Order[]> {
  let query = supabase.from('orders').select(ORDER_SELECT).order('created_at', { ascending: false });
  if (opts?.buyerId) query = query.eq('buyer_id', opts.buyerId);
  if (opts?.sellerId) query = query.eq('seller_id', opts.sellerId);
  if (opts?.status) query = query.eq('status', opts.status);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Order[];
}

export async function updateOrderStatus(orderId: string, status: string): Promise<void> {
  const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
  if (error) throw new Error(error.message);
}

export async function updatePaymentStatus(orderId: string, payment_status: string): Promise<void> {
  const { error } = await supabase.from('orders').update({ payment_status }).eq('id', orderId);
  if (error) throw new Error(error.message);
}
