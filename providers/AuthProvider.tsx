import * as Linking from 'expo-linking';
import { useEffect } from 'react';

import { createSessionFromAuthUrl, isAuthVerificationUrl } from '@/lib/auth/callback';
import { supabase } from '@/lib/supabase/client';
import { useAuthStore } from '@/store/authStore';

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
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [setSession]);

  return children;
}
