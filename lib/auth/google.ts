import * as WebBrowser from 'expo-web-browser';

import { createSessionFromAuthUrl } from '@/lib/auth/callback';
import { getAuthRedirectUrl } from '@/lib/auth/redirect';
import { supabase } from '@/lib/supabase/client';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithGoogle(): Promise<{ ok: true } | { ok: false; message: string }> {
  const redirectTo = getAuthRedirectUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    return { ok: false, message: error.message };
  }
  if (!data.url) {
    return { ok: false, message: 'Google giriş bağlantısı alınamadı.' };
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type === 'cancel' || result.type === 'dismiss') {
    return { ok: false, message: 'Google girişi iptal edildi.' };
  }
  if (result.type !== 'success') {
    return { ok: false, message: 'Google girişi tamamlanamadı.' };
  }

  return createSessionFromAuthUrl(result.url);
}
