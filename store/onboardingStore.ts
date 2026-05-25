import { create } from 'zustand';

import { getSessionUserId } from '@/lib/supabase/auth';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import {
  loadOnboardingStateFromUser,
  syncConsentsToUser,
  syncNotificationPermissionToUser,
  syncOnboardingCompletedToUser,
  syncProfileToUser,
} from '@/lib/supabase/users';
import { getOnboardingState, saveOnboardingState } from '@/lib/storage/onboarding';
import { saveLocalProfile } from '@/lib/storage/local/profile';
import type { OnboardingConsents, OnboardingState, UserProfile } from '@/types';

interface OnboardingStore extends OnboardingState {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setProfile: (profile: UserProfile) => Promise<void>;
  setConsents: (consents: OnboardingConsents) => Promise<void>;
  setNotificationPermission: (
    permission: OnboardingState['notificationPermission']
  ) => Promise<void>;
  markCompleted: () => Promise<void>;
  reset: () => Promise<void>;
}

async function pushProfileToCloud(profile: UserProfile): Promise<void> {
  if (!isSupabaseConfigured) return;
  const userId = await getSessionUserId();
  if (userId) await syncProfileToUser(userId, profile);
}

async function pushConsentsToCloud(consents: OnboardingConsents): Promise<void> {
  if (!isSupabaseConfigured) return;
  const userId = await getSessionUserId();
  if (userId) await syncConsentsToUser(userId, consents);
}

async function pushNotificationToCloud(
  permission: OnboardingState['notificationPermission']
): Promise<void> {
  if (!isSupabaseConfigured) return;
  const userId = await getSessionUserId();
  if (userId) await syncNotificationPermissionToUser(userId, permission);
}

async function pushCompletedToCloud(completedAt: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  const userId = await getSessionUserId();
  if (userId) await syncOnboardingCompletedToUser(userId, completedAt);
}

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  completed: false,
  notificationPermission: 'undetermined',
  isHydrated: false,

  hydrate: async () => {
    const userId = await getSessionUserId();
    if (userId && isSupabaseConfigured) {
      const remote = await loadOnboardingStateFromUser(userId);
      set({
        completed: false,
        notificationPermission: 'undetermined',
        ...remote,
        isHydrated: true,
      });
      return;
    }

    const state = await getOnboardingState();
    const { quietHours: _legacy, ...rest } = state as OnboardingState & {
      quietHours?: unknown;
    };
    set({ ...rest, isHydrated: true });
  },

  setProfile: async (profile) => {
    await saveLocalProfile(profile);
    await pushProfileToCloud(profile);
    const next = await saveOnboardingState({ profile });
    set({ profile: next.profile });
  },

  setConsents: async (consents) => {
    await pushConsentsToCloud(consents);
    const next = await saveOnboardingState({ consents });
    set({ consents: next.consents });
  },

  setNotificationPermission: async (notificationPermission) => {
    await pushNotificationToCloud(notificationPermission);
    const next = await saveOnboardingState({ notificationPermission });
    set({ notificationPermission: next.notificationPermission });
  },

  markCompleted: async () => {
    const completedAt = new Date().toISOString();
    await pushCompletedToCloud(completedAt);
    const next = await saveOnboardingState({
      completed: true,
      completedAt,
    });
    set({ completed: next.completed, completedAt: next.completedAt });
  },

  reset: async () => {
    const { resetOnboarding } = await import('@/lib/storage/onboarding');
    await resetOnboarding();
    set({
      completed: false,
      completedAt: undefined,
      profile: undefined,
      consents: undefined,
      notificationPermission: 'undetermined',
    });
  },
}));
