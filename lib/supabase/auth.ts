import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

export async function getSessionUserId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

export function requireSessionUserId(userId: string | null): asserts userId is string {
  if (!userId) {
    throw new Error('Oturum gerekli.');
  }
}
