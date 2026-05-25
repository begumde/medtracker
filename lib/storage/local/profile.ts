import AsyncStorage from '@react-native-async-storage/async-storage';

import type { UserProfile } from '@/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';

export async function getLocalProfile(): Promise<UserProfile | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.profile);
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function saveLocalProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
}
