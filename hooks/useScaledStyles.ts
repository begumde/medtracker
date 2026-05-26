import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { useTypography, type TypographyHelpers } from '@/hooks/useTypography';

type NamedStyles<T> = {
  [P in keyof T]: ViewStyle | TextStyle | ImageStyle;
};

export function useScaledStyles<T extends NamedStyles<T>>(
  factory: (t: TypographyHelpers) => T
): T {
  const typography = useTypography();
  return useMemo(
    () => StyleSheet.create(factory(typography)),
    [factory, typography.textSize]
  );
}
