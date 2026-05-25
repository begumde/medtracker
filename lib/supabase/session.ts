import type { Session } from '@supabase/supabase-js';

import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

/** JWT geçerli ama Supabase Auth'ta kullanıcı silinmiş / proje değişmiş. */
export function isInvalidSessionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const message = 'message' in error && typeof error.message === 'string' ? error.message : '';
  return (
    message.includes('User from sub claim in JWT does not exist') ||
    message.includes('user_not_found') ||
    message.includes('Invalid Refresh Token') ||
    message.includes('refresh_token_not_found')
  );
}

/** Sunucuda doğrulanmış oturum; geçersizse yerel oturumu siler. */
export async function getValidatedSession(): Promise<Session | null> {
  if (!isSupabaseConfigured) return null;

  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData.session;
  if (!session) return null;

  const { data: userData, error } = await supabase.auth.getUser();
  if (error) {
    if (isInvalidSessionError(error)) {
      await supabase.auth.signOut({ scope: 'local' });
      return null;
    }
    throw error;
  }

  if (!userData.user) {
    await supabase.auth.signOut({ scope: 'local' });
    return null;
  }

  return { ...session, user: userData.user };
}

export async function clearLocalAuthSession(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' });
}
