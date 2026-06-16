import { supabase } from './supabase';
import type { User, UserRole } from '@/types';

export async function fetchUsers(opts?: { role?: UserRole; search?: string }): Promise<User[]> {
  let query = supabase
    .from('users')
    .select('id, full_name, email, phone, role, avatar_url, is_active, balance, created_at')
    .order('created_at', { ascending: false });
  if (opts?.role) query = query.eq('role', opts.role);
  if (opts?.search) query = query.ilike('full_name', `%${opts.search}%`);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as User[];
}

export async function setUserActive(userId: string, isActive: boolean): Promise<void> {
  const { error } = await supabase.from('users').update({ is_active: isActive }).eq('id', userId);
  if (error) throw new Error(error.message);
}

export async function updateUserProfile(
  userId: string,
  fields: Partial<Pick<User, 'full_name' | 'phone' | 'avatar_url'>>,
): Promise<User> {
  const { data, error } = await supabase
    .from('users')
    .update(fields)
    .eq('id', userId)
    .select('id, full_name, email, phone, role, avatar_url, is_active, balance, created_at')
    .single();
  if (error) throw new Error(error.message);
  return data as User;
}
