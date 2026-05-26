import { isValidTime } from '@/lib/time';

export const TIMES_PER_DAY_OPTIONS = [1, 2, 3, 4] as const;
export type TimesPerDay = (typeof TIMES_PER_DAY_OPTIONS)[number];

const DEFAULT_TIMES_BY_COUNT: Record<TimesPerDay, string[]> = {
  1: ['08:00'],
  2: ['08:00', '20:00'],
  3: ['10:00', '15:00', '21:00'],
  4: ['08:00', '12:00', '17:00', '22:00'],
};

export function getDefaultTimesForCount(count: TimesPerDay): string[] {
  return [...DEFAULT_TIMES_BY_COUNT[count]];
}

export function resizeScheduleTimes(current: string[], count: TimesPerDay): string[] {
  const defaults = getDefaultTimesForCount(count);
  if (count <= current.length) {
    return current.slice(0, count);
  }
  const next = [...current];
  for (let i = current.length; i < count; i++) {
    next.push(defaults[i] ?? defaults[defaults.length - 1]);
  }
  return next;
}

export function hasDuplicateTimes(times: string[]): boolean {
  return new Set(times).size !== times.length;
}

export function areScheduleTimesValid(times: string[]): boolean {
  return times.length > 0 && times.every(isValidTime) && !hasDuplicateTimes(times);
}
