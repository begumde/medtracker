import { getValidatedSession } from '@/lib/supabase/session';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export async function getSessionUserId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const session = await getValidatedSession();
  return session?.user.id ?? null;
}

export function requireSessionUserId(userId: string | null): asserts userId is string {
  if (!userId) {
    throw new Error('Oturum gerekli.');
  }
}
