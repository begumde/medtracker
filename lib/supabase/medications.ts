import type { DbUserMedication, DbUserSchedule, DbUserScheduleInsert } from '@/types/database';
import type { Medication, Schedule } from '@/types';

import { requireSessionUserId } from '@/lib/supabase/auth';
import { supabase } from '@/lib/supabase/client';
import { ensureUserRowExists } from '@/lib/supabase/users';

function rowToSchedule(row: DbUserSchedule): Schedule {
  return {
    id: row.id,
    medicationId: row.medication_id,
    time: row.time,
    startDate: row.start_date,
    endDate: row.end_date,
    enabled: row.enabled,
  };
}

function rowsToMedication(med: DbUserMedication, scheduleRows: DbUserSchedule[]): Medication {
  return {
    id: med.id,
    name: med.name,
    dose: med.dose ?? undefined,
    createdAt: med.created_at,
    schedules: scheduleRows.filter((s) => s.medication_id === med.id).map(rowToSchedule),
  };
}

export async function listMedications(userId: string): Promise<Medication[]> {
  requireSessionUserId(userId);

  const { data: meds, error: medError } = await supabase
    .from('user_medications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (medError) throw medError;
  if (!meds?.length) return [];

  const medicationIds = meds.map((m) => m.id);
  const { data: schedules, error: schedError } = await supabase
    .from('user_schedules')
    .select('*')
    .eq('user_id', userId)
    .in('medication_id', medicationIds);

  if (schedError) throw schedError;

  const scheduleRows = (schedules ?? []) as DbUserSchedule[];
  return (meds as DbUserMedication[]).map((med) => rowsToMedication(med, scheduleRows));
}

export async function addMedication(
  userId: string,
  input: Omit<Medication, 'id' | 'createdAt' | 'schedules'> & {
    schedules: Omit<Schedule, 'id' | 'medicationId'>[];
  }
): Promise<Medication> {
  requireSessionUserId(userId);
  await ensureUserRowExists(userId);

  const { data: med, error: medError } = await supabase
    .from('user_medications')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      dose: input.dose?.trim() || null,
    })
    .select('*')
    .single();

  if (medError) throw medError;
  const medication = med as DbUserMedication;

  const scheduleInserts: DbUserScheduleInsert[] = input.schedules.map((s) => ({
    user_id: userId,
    medication_id: medication.id,
    time: s.time,
    start_date: s.startDate ?? new Date().toISOString().slice(0, 10),
    end_date: s.endDate ?? new Date().toISOString().slice(0, 10),
    enabled: s.enabled,
  }));

  if (scheduleInserts.length === 0) {
    return rowsToMedication(medication, []);
  }

  const { data: scheduleRows, error: schedError } = await supabase
    .from('user_schedules')
    .insert(scheduleInserts)
    .select('*');

  if (schedError) throw schedError;

  return rowsToMedication(medication, (scheduleRows ?? []) as DbUserSchedule[]);
}

export async function deleteMedication(userId: string, medicationId: string): Promise<void> {
  requireSessionUserId(userId);

  const { error } = await supabase
    .from('user_medications')
    .delete()
    .eq('id', medicationId)
    .eq('user_id', userId);

  if (error) throw error;
}
