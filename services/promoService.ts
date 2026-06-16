import { supabase } from './supabase';
import type { PromoCode } from '@/types';

export async function fetchMyPromoCode(influencerId: string): Promise<PromoCode | null> {
  const { data, error } = await supabase
    .from('promo_codes')
    .select('*')
    .eq('influencer_id', influencerId)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as PromoCode | null;
}

export async function createPromoCode(influencerId: string, code: string): Promise<PromoCode> {
  const { data, error } = await supabase
    .from('promo_codes')
    .insert({ influencer_id: influencerId, code: code.toUpperCase().trim() })
    .select()
    .single();
  if (error) {
    throw new Error(error.code === '23505' ? 'Ce code existe déjà' : error.message);
  }
  return data as PromoCode;
}
