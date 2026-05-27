import { isValidTime } from '@/lib/time';

export const MIN_TIMES_PER_DAY = 1;
export const MAX_TIMES_PER_DAY = 10;

const DAY_START_MINUTES = 8 * 60; // 08:00

/** Dozlar arası saat aralığı (ilk doz her zaman 08:00). */
function getIntervalHours(count: number): number {
  if (count <= 1) return 0;
  if (count === 2) return 12;
  if (count === 3) return 8;
  if (count === 4) return 6;
  if (count === 5) return 4.5;
  return Math.round((24 / count) * 2) / 2;
}

function minutesToTime(totalMinutes: number): string {
  const dayMinutes = 24 * 60;
  const wrapped = ((totalMinutes % dayMinutes) + dayMinutes) % dayMinutes;
  const rounded = Math.round(wrapped / 30) * 30;
  const normalized = rounded % dayMinutes;
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function isValidTimesPerDay(count: number): boolean {
  return Number.isInteger(count) && count >= MIN_TIMES_PER_DAY && count <= MAX_TIMES_PER_DAY;
}

export function getDefaultTimesForCount(count: number): string[] {
  if (!isValidTimesPerDay(count)) return ['08:00'];
  if (count === 1) return ['08:00'];

  const intervalMinutes = getIntervalHours(count) * 60;

  return Array.from({ length: count }, (_, index) =>
    minutesToTime(DAY_START_MINUTES + intervalMinutes * index)
  );
}

export function hasDuplicateTimes(times: string[]): boolean {
  return new Set(times).size !== times.length;
}

export function areScheduleTimesValid(times: string[]): boolean {
  return times.length > 0 && times.every(isValidTime) && !hasDuplicateTimes(times);
}
