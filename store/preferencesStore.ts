import { create } from 'zustand';

import type { TextSizeMode } from '@/constants/typography';
import { getPreferences, savePreferences } from '@/lib/storage/preferences';

interface PreferencesStore {
  textSize: TextSizeMode;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setTextSize: (textSize: TextSizeMode) => Promise<void>;
}

export const usePreferencesStore = create<PreferencesStore>((set) => ({
  textSize: 'normal',
  isHydrated: false,

  hydrate: async () => {
    const prefs = await getPreferences();
    set({ textSize: prefs.textSize, isHydrated: true });
  },

  setTextSize: async (textSize) => {
    await savePreferences({ textSize });
    set({ textSize });
  },
}));
