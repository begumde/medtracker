import { format, getDay, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

import type { Schedule } from '@/types';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value);
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  return !Number.isNaN(parseISO(value).getTime());
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseDateString(value: string): Date {
  return parseISO(value);
}

export function timeStringToDate(time: string): Date {
  const [hour, minute] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function dateToTimeString(date: Date): string {
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minute}`;
}

export function isValidDateRange(startDate: string, endDate: string): boolean {
  if (!isValidDateString(startDate) || !isValidDateString(endDate)) return false;
  return startDate <= endDate;
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  const startLabel = format(start, 'd MMM', { locale: tr });
  const endLabel = format(end, 'd MMM yyyy', { locale: tr });
  if (startDate === endDate) return endLabel;
  return `${startLabel} – ${endLabel}`;
}

export function formatDateLabel(dateString: string): string {
  return format(parseISO(dateString), 'd MMMM yyyy', { locale: tr });
}

/** JS getDay: 0=Pazar … 6=Cumartesi. Eski kayıtlarda 7=Pazar olarak saklanmış olabilir. */
function normalizeDaysOfWeek(days: number[]): number[] {
  return [...new Set(days.map((day) => (day === 7 ? 0 : day)))].sort((a, b) => a - b);
}

function legacyScheduleMatchesDay(daysOfWeek: number[], dayIndex: number): boolean {
  return normalizeDaysOfWeek(daysOfWeek).includes(dayIndex);
}

export function scheduleMatchesDate(schedule: Schedule, date: Date): boolean {
  if (!schedule.enabled) return false;

  if (schedule.startDate && schedule.endDate) {
    const day = toDateString(date);
    return day >= schedule.startDate && day <= schedule.endDate;
  }

  if (schedule.daysOfWeek?.length) {
    return legacyScheduleMatchesDay(schedule.daysOfWeek, getDay(date));
  }

  return false;
}

export function getScheduleDateRange(schedule: Schedule): { startDate: string; endDate: string } | null {
  if (schedule.startDate && schedule.endDate) {
    return { startDate: schedule.startDate, endDate: schedule.endDate };
  }
  return null;
}
