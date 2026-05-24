import AsyncStorage from '@react-native-async-storage/async-storage';

import type { OnboardingState } from '@/types';
import { STORAGE_KEYS } from './keys';

const DEFAULT_STATE: OnboardingState = {
  completed: false,
  notificationPermission: 'undetermined',
};

export async function getOnboardingState(): Promise<OnboardingState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.onboarding);
  if (!raw) return { ...DEFAULT_STATE };
  return { ...DEFAULT_STATE, ...JSON.parse(raw) };
}

export async function saveOnboardingState(
  state: Partial<OnboardingState>
): Promise<OnboardingState> {
  const current = await getOnboardingState();
  const next = { ...current, ...state };
  await AsyncStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify(next));
  return next;
}

export async function completeOnboarding(): Promise<OnboardingState> {
  return saveOnboardingState({
    completed: true,
    completedAt: new Date().toISOString(),
  });
}

export async function resetOnboarding(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.onboarding);
}
