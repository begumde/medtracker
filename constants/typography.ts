export type TextSizeMode = 'normal' | 'large';

export const TEXT_SCALES: Record<TextSizeMode, number> = {
  normal: 1,
  large: 1.3,
};

export const SPACING_SCALES: Record<TextSizeMode, number> = {
  normal: 1,
  large: 1.12,
};

export function scaleFont(size: number, mode: TextSizeMode): number {
  return Math.round(size * TEXT_SCALES[mode]);
}

export function scaleSpace(size: number, mode: TextSizeMode): number {
  return Math.round(size * SPACING_SCALES[mode]);
}
