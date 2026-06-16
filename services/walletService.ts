import { supabase } from './supabase';
import type { Transaction, User } from '@/types';

export async function fetchBalance(userId: string): Promise<number> {
  const { data, error } = await supabase.from('users').select('balance').eq('id', userId).single();
  if (error) throw new Error(error.message);
  return Number((data as Pick<User, 'balance'>).balance ?? 0);
}

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Transaction[];
}
