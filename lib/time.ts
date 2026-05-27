import { format, getDay, isValid, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';

import type { Medication, Schedule } from '@/types';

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
  if (!isValid(date)) {
    return format(new Date(), 'yyyy-MM-dd');
  }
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

/** 24 saat formatı, dakika nokta ile (ör. 19.00, 09.30). */
export function formatTimeDisplay(time: string): string {
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const hour = String(h).padStart(2, '0');
  const minute = String(m).padStart(2, '0');
  return `${hour}.${minute}`;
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
  return format(parseISO(dateString), 'd MMMM', { locale: tr });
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
  if (!isValid(date)) return false;

  if (schedule.startDate && schedule.endDate) {
    const day = toDateString(date);
    return day >= schedule.startDate && day <= schedule.endDate;
  }

  if (schedule.daysOfWeek?.length) {
    return legacyScheduleMatchesDay(schedule.daysOfWeek, getDay(date));
  }

  return false;
}

/** Bugünkü doz saatleri ve (hepsi aynıysa) tek tarih aralığı. */
export function formatTodayScheduleSummary(
  schedules: Schedule[],
  date: Date = new Date()
): { times: string; dateRange: string | null } {
  const active = schedules
    .filter((s) => scheduleMatchesDate(s, date))
    .sort((a, b) => a.time.localeCompare(b.time));

  if (active.length === 0) {
    return { times: '', dateRange: null };
  }

  const times = active.map((s) => s.time).join(' · ');
  const { startDate, endDate } = active[0];
  const sameRange = active.every(
    (s) => s.startDate === startDate && s.endDate === endDate
  );
  const dateRange =
    sameRange && startDate && endDate ? formatDateRange(startDate, endDate) : null;

  return { times, dateRange };
}

/** İlacın verilen günde en az bir planlı dozu var mı? */
export function medicationHasScheduleOnDate(
  medication: Medication,
  date: Date = new Date()
): boolean {
  return medication.schedules.some((s) => scheduleMatchesDate(s, date));
}

export function filterMedicationsForDate(
  medications: Medication[],
  date: Date = new Date()
): Medication[] {
  return medications.filter((med) => medicationHasScheduleOnDate(med, date));
}

export interface NextDoseSlot {
  time: string;
  medications: Medication[];
}

/** Sıradaki doz saati ve o saatte alınacak tüm ilaçlar. */
export function getNextDoseSlot(
  medications: Medication[],
  date: Date = new Date()
): NextDoseSlot | null {
  const now = format(date, 'HH:mm');

  const entries = medications
    .flatMap((med) =>
      med.schedules
        .filter((s) => scheduleMatchesDate(s, date))
        .map((s) => ({ medication: med, time: s.time }))
    )
    .sort(
      (a, b) =>
        a.time.localeCompare(b.time) ||
        a.medication.name.localeCompare(b.medication.name, 'tr')
    );

  if (entries.length === 0) return null;

  const slotTime = entries.find((entry) => entry.time >= now)?.time;
  if (!slotTime) return null;

  const seen = new Set<string>();
  const medicationsAtSlot: Medication[] = [];
  for (const entry of entries) {
    if (entry.time !== slotTime || seen.has(entry.medication.id)) continue;
    seen.add(entry.medication.id);
    medicationsAtSlot.push(entry.medication);
  }

  return { time: slotTime, medications: medicationsAtSlot };
}

export function getScheduleDateRange(schedule: Schedule): { startDate: string; endDate: string } | null {
  if (schedule.startDate && schedule.endDate) {
    return { startDate: schedule.startDate, endDate: schedule.endDate };
  }
  return null;
}
