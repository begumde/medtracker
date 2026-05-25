import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { clearCloudSyncedFlag } from '@/lib/supabase/sync';
import { clearPreAuthDeviceData } from '@/lib/storage/clear-device-data';
import { clearLocalAuthSession, getValidatedSession, isInvalidSessionError } from '@/lib/supabase/session';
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

    let session: Session | null = null;
    try {
      session = await getValidatedSession();
    } catch (error) {
      if (isInvalidSessionError(error)) {
        await clearLocalAuthSession();
      } else {
        throw error;
      }
    }

    set({
      session,
      user: session?.user ?? null,
      isHydrated: true,
    });

    if (session) {
      await clearPreAuthDeviceData();
    }
  },

  setSession: (session) => {
    set({
      session,
      user: session?.user ?? null,
    });
  },

  signOut: async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      await clearLocalAuthSession();
    }
    await clearPreAuthDeviceData();
    await clearCloudSyncedFlag();
    set({
      session: null,
      user: null,
    });
  },
}));
