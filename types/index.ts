export interface UserProfile {
  displayName: string;
  age: number;
  updatedAt: string;
}

export interface OnboardingConsents {
  kvkkAccepted: boolean;
  medicalDisclaimerAccepted: boolean;
  acceptedAt: string;
}

export interface QuietHours {
  enabled: boolean;
  start: string;
  end: string;
}

export type NotificationPermissionStatus = 'granted' | 'denied' | 'undetermined';

export interface OnboardingState {
  completed: boolean;
  completedAt?: string;
  profile?: UserProfile;
  consents?: OnboardingConsents;
  notificationPermission: NotificationPermissionStatus;
  quietHours?: QuietHours;
}

export interface Schedule {
  id: string;
  medicationId: string;
  time: string;
  startDate?: string;
  endDate?: string;
  enabled: boolean;
  /** @deprecated Eski kayıtlar */
  endTime?: string;
  /** @deprecated Eski kayıtlar */
  daysOfWeek?: number[];
}

export interface Medication {
  id: string;
  name: string;
  dose?: string;
  schedules: Schedule[];
  createdAt: string;
}

export type DoseStatus = 'taken' | 'missed' | 'skipped';

export interface DoseLog {
  id: string;
  medicationId: string;
  scheduledAt: string;
  takenAt?: string;
  status: DoseStatus;
}
