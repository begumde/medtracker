import type {
  NotificationPermissionStatus,
  OnboardingConsents,
  OnboardingState,
  UserProfile,
} from '@/types';
import type { DbUser } from '@/types/database';

import { getAvatarSignedUrl } from '@/lib/supabase/avatars';
import { requireSessionUserId } from '@/lib/supabase/auth';
import { supabase } from '@/lib/supabase/client';

const DEFAULT_DISPLAY_NAME = 'Kullanıcı';
const DEFAULT_AGE = 18;

export function dbUserToProfile(row: DbUser): UserProfile {
  return {
    displayName: row.display_name,
    age: row.age,
    updatedAt: row.updated_at,
    avatarPath: row.avatar_path ?? null,
  };
}

export async function profileWithAvatarUrl(profile: UserProfile): Promise<UserProfile> {
  if (!profile.avatarPath) return profile;
  const avatarUrl = await getAvatarSignedUrl(profile.avatarPath);
  return { ...profile, avatarUrl: avatarUrl ?? null };
}

export function dbUserToOnboardingState(row: DbUser): OnboardingState {
  const profile: UserProfile = dbUserToProfile(row);

  const consents: OnboardingConsents | undefined =
    row.kvkk_accepted_at && row.medical_disclaimer_accepted_at
      ? {
          kvkkAccepted: true,
          medicalDisclaimerAccepted: true,
          acceptedAt: row.kvkk_accepted_at,
        }
      : undefined;

  return {
    completed: Boolean(row.onboarding_completed_at),
    completedAt: row.onboarding_completed_at ?? undefined,
    profile,
    consents,
    notificationPermission: row.notification_permission,
  };
}

export async function fetchUserRow(userId: string): Promise<DbUser | null> {
  const { data, error } = await supabase.from('users').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as DbUser | null;
}

async function assertAuthUserExists(userId: string): Promise<void> {
  const { data } = await supabase.auth.getSession();
  if (!data.session?.user || data.session.user.id !== userId) {
    throw new Error('Oturum geçersiz. Lütfen tekrar giriş yapın.');
  }
}

/** public.users satırının var olduğundan emin olur (trigger veya upsert). */
export async function ensureUserRowExists(userId: string): Promise<DbUser> {
  requireSessionUserId(userId);
  await assertAuthUserExists(userId);

  const existing = await fetchUserRow(userId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from('users')
    .upsert(
      {
        id: userId,
        display_name: DEFAULT_DISPLAY_NAME,
        age: DEFAULT_AGE,
        notification_permission: 'undetermined',
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (error) throw error;
  return data as DbUser;
}

export async function upsertUserRow(
  userId: string,
  patch: Partial<{
    display_name: string;
    age: number;
    kvkk_accepted_at: string | null;
    medical_disclaimer_accepted_at: string | null;
    onboarding_completed_at: string | null;
    notification_permission: NotificationPermissionStatus;
  }>
): Promise<DbUser> {
  requireSessionUserId(userId);
  await assertAuthUserExists(userId);

  const existing = await ensureUserRowExists(userId);

  const row = {
    id: userId,
    display_name: patch.display_name ?? existing.display_name,
    age: patch.age ?? existing.age,
    kvkk_accepted_at:
      patch.kvkk_accepted_at !== undefined ? patch.kvkk_accepted_at : existing.kvkk_accepted_at,
    medical_disclaimer_accepted_at:
      patch.medical_disclaimer_accepted_at !== undefined
        ? patch.medical_disclaimer_accepted_at
        : existing.medical_disclaimer_accepted_at,
    onboarding_completed_at:
      patch.onboarding_completed_at !== undefined
        ? patch.onboarding_completed_at
        : existing.onboarding_completed_at,
    notification_permission:
      patch.notification_permission ?? existing.notification_permission,
  };

  const { data, error } = await supabase
    .from('users')
    .upsert(row, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) throw error;
  return data as DbUser;
}

export async function syncProfileToUser(userId: string, profile: UserProfile): Promise<void> {
  await upsertUserRow(userId, {
    display_name: profile.displayName,
    age: profile.age,
  });
}

export async function syncConsentsToUser(userId: string, consents: OnboardingConsents): Promise<void> {
  const acceptedAt = consents.acceptedAt;
  await upsertUserRow(userId, {
    kvkk_accepted_at: consents.kvkkAccepted ? acceptedAt : null,
    medical_disclaimer_accepted_at: consents.medicalDisclaimerAccepted ? acceptedAt : null,
  });
}

export async function syncNotificationPermissionToUser(
  userId: string,
  permission: NotificationPermissionStatus
): Promise<void> {
  await upsertUserRow(userId, { notification_permission: permission });
}

export async function syncOnboardingCompletedToUser(userId: string, completedAt: string): Promise<void> {
  await upsertUserRow(userId, { onboarding_completed_at: completedAt });
}

export async function loadOnboardingStateFromUser(userId: string): Promise<OnboardingState | null> {
  const row = await fetchUserRow(userId);
  if (!row) return null;
  const state = dbUserToOnboardingState(row);
  if (state.profile) {
    state.profile = await profileWithAvatarUrl(state.profile);
  }
  return state;
}
