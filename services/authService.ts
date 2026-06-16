import { callFunction } from './supabase';
import type { AuthSession, UserRole } from '@/types';

export async function login(email: string, password: string): Promise<AuthSession> {
  return callFunction<AuthSession>('auth-login', { action: 'login', email, password });
}

export interface RegisterParams {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  role: Extract<UserRole, 'buyer' | 'seller' | 'influencer'>;
}

export async function register(params: RegisterParams): Promise<AuthSession> {
  return callFunction<AuthSession>('auth-login', { action: 'register', ...params });
}
