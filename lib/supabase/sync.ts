import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/lib/storage/keys';

export async function clearCloudSyncedFlag(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.cloudSynced);
}
