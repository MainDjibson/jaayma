import { useAuthStore } from '@/stores/authStore';
import type { User, UserRole } from '@/types';

export function useAuth() {
  const session = useAuthStore((s) => s.session);
  const logout = useAuthStore((s) => s.logout);
  const updateUser = useAuthStore((s) => s.updateUser);

  const user: User | null = session?.user ?? null;
  const role: UserRole | null = user?.role ?? null;

  return {
    user,
    role,
    token: session?.token ?? null,
    isLoggedIn: !!session,
    logout,
    updateUser,
  };
}
