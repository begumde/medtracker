import { getSessionUserId } from '@/lib/supabase/auth';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import {
  addMedication as addMedicationRemote,
  deleteMedication as deleteMedicationRemote,
  listMedications,
} from '@/lib/supabase/medications';
import {
  addLocalMedication,
  deleteLocalMedication,
  getLocalMedications,
} from '@/lib/storage/local/medications';
import type { Medication, Schedule } from '@/types';

async function useRemote(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  return getSessionUserId();
}

export async function getMedications(): Promise<Medication[]> {
  const userId = await useRemote();
  if (userId) return listMedications(userId);
  return getLocalMedications();
}

export async function addMedication(
  input: Omit<Medication, 'id' | 'createdAt' | 'schedules'> & {
    schedules: Omit<Schedule, 'id' | 'medicationId'>[];
  }
): Promise<Medication> {
  const userId = await useRemote();
  if (userId) return addMedicationRemote(userId, input);
  return addLocalMedication(input);
}

export async function deleteMedication(id: string): Promise<void> {
  const userId = await useRemote();
  if (userId) {
    await deleteMedicationRemote(userId, id);
    return;
  }
  await deleteLocalMedication(id);
}
