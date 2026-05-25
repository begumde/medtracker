import * as Linking from 'expo-linking';
import { useEffect } from 'react';

import { createSessionFromAuthUrl, isAuthVerificationUrl } from '@/lib/auth/callback';
import { supabase } from '@/lib/supabase/client';
import { clearPreAuthDeviceData } from '@/lib/storage/clear-device-data';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    const handleUrl = (url: string) => {
      if (!isAuthVerificationUrl(url)) return;
      void createSessionFromAuthUrl(url);
    };

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);

      if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        void clearPreAuthDeviceData();
        if (event === 'SIGNED_IN') {
          void useOnboardingStore.getState().hydrate();
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [setSession]);

  return children;
}
