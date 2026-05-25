import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase } from '@/lib/supabase/client';

interface AuthStore {
  isHydrated: boolean;
  session: Session | null;
  user: User | null;
  hydrate: () => Promise<void>;
  setSession: (session: Session | null) => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isHydrated: false,
  session: null,
  user: null,

  hydrate: async () => {
    await AsyncStorage.removeItem('@medtrack/guest_mode');

    const { data } = await supabase.auth.getSession();
    const session = data.session;
    set({
      session,
      user: session?.user ?? null,
      isHydrated: true,
    });
  },

  setSession: (session) => {
    set({
      session,
      user: session?.user ?? null,
    });
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      session: null,
      user: null,
    });
  },
}));
