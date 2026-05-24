import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Medication, Schedule } from '@/types';
import { STORAGE_KEYS } from './keys';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export async function getMedications(): Promise<Medication[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.medications);
  if (!raw) return [];
  return JSON.parse(raw);
}

async function saveMedications(medications: Medication[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.medications, JSON.stringify(medications));
}

export async function addMedication(
  input: Omit<Medication, 'id' | 'createdAt' | 'schedules'> & {
    schedules: Omit<Schedule, 'id' | 'medicationId'>[];
  }
): Promise<Medication> {
  const medications = await getMedications();
  const id = generateId();
  const medication: Medication = {
    id,
    name: input.name.trim(),
    dose: input.dose?.trim() || undefined,
    createdAt: new Date().toISOString(),
    schedules: input.schedules.map((s) => ({
      ...s,
      id: generateId(),
      medicationId: id,
    })),
  };
  await saveMedications([...medications, medication]);
  return medication;
}

export async function deleteMedication(id: string): Promise<void> {
  const medications = await getMedications();
  await saveMedications(medications.filter((m) => m.id !== id));
}
