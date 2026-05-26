import { useMemo } from 'react';

import { scaleFont, scaleSpace, type TextSizeMode } from '@/constants/typography';
import { usePreferencesStore } from '@/store/preferencesStore';

export function useTypography() {
  const textSize = usePreferencesStore((s) => s.textSize);

  return useMemo(() => {
    const fs = (size: number) => scaleFont(size, textSize);
    const sp = (size: number) => scaleSpace(size, textSize);
    return {
      textSize,
      isLarge: textSize === 'large',
      fs,
      sp,
    };
  }, [textSize]);
}

export type TypographyHelpers = ReturnType<typeof useTypography>;
