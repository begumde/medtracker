import type { DoseStatus, NotificationPermissionStatus } from '@/types';

export interface DbUser {
  id: string;
  display_name: string;
  age: number;
  kvkk_accepted_at: string | null;
  medical_disclaimer_accepted_at: string | null;
  onboarding_completed_at: string | null;
  notification_permission: NotificationPermissionStatus;
  avatar_path?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbUserMedication {
  id: string;
  user_id: string;
  name: string;
  dose: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbUserSchedule {
  id: string;
  user_id: string;
  medication_id: string;
  time: string;
  start_date: string;
  end_date: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbUserDoseLog {
  id: string;
  user_id: string;
  medication_id: string;
  schedule_id: string | null;
  scheduled_at: string;
  taken_at: string | null;
  status: DoseStatus;
  created_at: string;
}

export interface DbUserScheduleInsert {
  user_id: string;
  medication_id: string;
  time: string;
  start_date: string;
  end_date: string;
  enabled: boolean;
}
