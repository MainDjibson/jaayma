import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthSession, User } from '@/types';

const STORAGE_KEY = 'jaayma_session';

interface AuthState {
  session: AuthSession | null;
  hydrated: boolean;
  setSession: (session: AuthSession | null) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  hydrated: false,
  setSession: (session) => {
    set({ session });
    if (session) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session)).catch(() => undefined);
    } else {
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
    }
  },
  updateUser: (user) => {
    const session = get().session;
    if (!session) return;
    const next = { ...session, user };
    set({ session: next });
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  },
  logout: () => {
    set({ session: null });
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) set({ session: JSON.parse(raw) as AuthSession });
    } catch {
      // session corrompue → ignorée
    } finally {
      set({ hydrated: true });
    }
  },
}));
