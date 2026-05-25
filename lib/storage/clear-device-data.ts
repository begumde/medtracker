import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/lib/storage/keys';

/** Auth öncesi cihazda kalan misafir verisi; oturum açıldığında kullanılmaz. */
export async function clearPreAuthDeviceData(): Promise<void> {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.onboarding,
    STORAGE_KEYS.profile,
    STORAGE_KEYS.medications,
    STORAGE_KEYS.cloudSynced,
  ]);
}
