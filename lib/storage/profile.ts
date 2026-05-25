import { getSessionUserId } from '@/lib/supabase/auth';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { fetchUserRow, syncProfileToUser } from '@/lib/supabase/users';
import { getLocalProfile, saveLocalProfile } from '@/lib/storage/local/profile';
import type { UserProfile } from '@/types';

export async function getProfile(): Promise<UserProfile | null> {
  if (isSupabaseConfigured) {
    const userId = await getSessionUserId();
    if (userId) {
      const row = await fetchUserRow(userId);
      if (row) {
        return {
          displayName: row.display_name,
          age: row.age,
          updatedAt: row.updated_at,
        };
      }
    }
  }
  return getLocalProfile();
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await saveLocalProfile(profile);
  if (isSupabaseConfigured) {
    const userId = await getSessionUserId();
    if (userId) {
      await syncProfileToUser(userId, profile);
    }
  }
}
