import AsyncStorage from '@react-native-async-storage/async-storage';

import type { TextSizeMode } from '@/constants/typography';
import { STORAGE_KEYS } from './keys';

export interface AppPreferences {
  textSize: TextSizeMode;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  textSize: 'normal',
};

export async function getPreferences(): Promise<AppPreferences> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.preferences);
  if (!raw) return { ...DEFAULT_PREFERENCES };
  return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
}

export async function savePreferences(patch: Partial<AppPreferences>): Promise<AppPreferences> {
  const current = await getPreferences();
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(next));
  return next;
}
