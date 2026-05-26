import { MD3LightTheme } from 'react-native-paper';

import { TEXT_SCALES, type TextSizeMode } from '@/constants/typography';

const baseColors = {
  primary: '#8B78FF',
  secondary: '#5451D6',
  background: '#F8F6FF',
  surface: '#FFFFFF',
  outline: '#E8E8F0',
};

function scalePaperFonts(scale: number) {
  const fonts = { ...MD3LightTheme.fonts };
  for (const key of Object.keys(fonts) as (keyof typeof fonts)[]) {
    const font = fonts[key];
    if (!('fontSize' in font) || typeof font.fontSize !== 'number') continue;
    fonts[key] = {
      ...font,
      fontSize: Math.round(font.fontSize * scale),
      lineHeight:
        'lineHeight' in font && typeof font.lineHeight === 'number'
          ? Math.round(font.lineHeight * scale)
          : font.lineHeight,
    };
  }
  return fonts;
}

export function createPaperTheme(textSize: TextSizeMode) {
  const scale = TEXT_SCALES[textSize];
  return {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      ...baseColors,
    },
    fonts: scalePaperFonts(scale),
  };
}
