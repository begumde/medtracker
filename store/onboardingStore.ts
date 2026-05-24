import { create } from 'zustand';

import { getOnboardingState, saveOnboardingState } from '@/lib/storage/onboarding';
import { getProfile, saveProfile } from '@/lib/storage/profile';
import type {
  OnboardingConsents,
  OnboardingState,
  QuietHours,
  UserProfile,
} from '@/types';

interface OnboardingStore extends OnboardingState {
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setProfile: (profile: UserProfile) => Promise<void>;
  setConsents: (consents: OnboardingConsents) => Promise<void>;
  setNotificationPermission: (
    permission: OnboardingState['notificationPermission']
  ) => Promise<void>;
  setQuietHours: (quietHours: QuietHours) => Promise<void>;
  markCompleted: () => Promise<void>;
  reset: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingStore>((set, get) => ({
  completed: false,
  notificationPermission: 'undetermined',
  isHydrated: false,

  hydrate: async () => {
    const [state, profile] = await Promise.all([getOnboardingState(), getProfile()]);
    set({
      ...state,
      profile: profile ?? state.profile,
      isHydrated: true,
    });
  },

  setProfile: async (profile) => {
    await saveProfile(profile);
    const next = await saveOnboardingState({ profile });
    set({ profile: next.profile });
  },

  setConsents: async (consents) => {
    const next = await saveOnboardingState({ consents });
    set({ consents: next.consents });
  },

  setNotificationPermission: async (notificationPermission) => {
    const next = await saveOnboardingState({ notificationPermission });
    set({ notificationPermission: next.notificationPermission });
  },

  setQuietHours: async (quietHours) => {
    const next = await saveOnboardingState({ quietHours });
    set({ quietHours: next.quietHours });
  },

  markCompleted: async () => {
    const next = await saveOnboardingState({
      completed: true,
      completedAt: new Date().toISOString(),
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
      quietHours: undefined,
    });
  },
}));
