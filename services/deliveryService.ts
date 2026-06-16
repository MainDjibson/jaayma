import { supabase } from './supabase';
import type { Delivery } from '@/types';

const DELIVERY_SELECT =
  '*, order:orders(*, product:products(*), buyer:users!orders_buyer_id_fkey(id, full_name, phone)), deliverer:users!deliveries_deliverer_id_fkey(id, full_name, phone)';

export async function fetchDeliveries(opts?: {
  delivererId?: string;
  status?: string;
  unassigned?: boolean;
}): Promise<Delivery[]> {
  let query = supabase.from('deliveries').select(DELIVERY_SELECT).order('created_at', { ascending: false });
  if (opts?.delivererId) query = query.eq('deliverer_id', opts.delivererId);
  if (opts?.status) query = query.eq('status', opts.status);
  if (opts?.unassigned) query = query.is('deliverer_id', null);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Delivery[];
}

export async function fetchDelivery(id: string): Promise<Delivery> {
  const { data, error } = await supabase.from('deliveries').select(DELIVERY_SELECT).eq('id', id).single();
  if (error) throw new Error(error.message);
  return data as Delivery;
}

export async function assignDeliverer(deliveryId: string, delivererId: string): Promise<void> {
  const { error } = await supabase
    .from('deliveries')
    .update({ deliverer_id: delivererId, status: 'in_progress' })
    .eq('id', deliveryId);
  if (error) throw new Error(error.message);
}

export async function updateDeliveryStatus(deliveryId: string, status: string, notes?: string): Promise<void> {
  const { error } = await supabase
    .from('deliveries')
    .update({ status, ...(notes !== undefined ? { notes } : {}) })
    .eq('id', deliveryId);
  if (error) throw new Error(error.message);
}
