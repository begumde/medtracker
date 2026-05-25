import type { DbUserDoseLog } from '@/types/database';
import type { DoseLog, DoseStatus } from '@/types';

import { requireSessionUserId } from '@/lib/supabase/auth';
import { supabase } from '@/lib/supabase/client';

function rowToDoseLog(row: DbUserDoseLog): DoseLog {
  return {
    id: row.id,
    medicationId: row.medication_id,
    scheduledAt: row.scheduled_at,
    takenAt: row.taken_at ?? undefined,
    status: row.status,
  };
}

export async function listDoseLogs(userId: string, limit = 100): Promise<DoseLog[]> {
  requireSessionUserId(userId);

  const { data, error } = await supabase
    .from('user_dose_logs')
    .select('*')
    .eq('user_id', userId)
    .order('scheduled_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return ((data ?? []) as DbUserDoseLog[]).map(rowToDoseLog);
}

export async function insertDoseLog(
  userId: string,
  input: {
    medicationId: string;
    scheduleId?: string;
    scheduledAt: string;
    takenAt?: string;
    status: DoseStatus;
  }
): Promise<DoseLog> {
  requireSessionUserId(userId);

  const { data, error } = await supabase
    .from('user_dose_logs')
    .insert({
      user_id: userId,
      medication_id: input.medicationId,
      schedule_id: input.scheduleId ?? null,
      scheduled_at: input.scheduledAt,
      taken_at: input.takenAt ?? null,
      status: input.status,
    })
    .select('*')
    .single();

  if (error) throw error;
  return rowToDoseLog(data as DbUserDoseLog);
}
