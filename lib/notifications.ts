import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { eachDayOfInterval, parseISO, setHours, setMinutes, isBefore } from 'date-fns';
import { Platform } from 'react-native';

import type { Medication, NotificationPermissionStatus, Schedule } from '@/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('medication-reminders', {
      name: 'İlaç Hatırlatmaları',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionStatus> {
  if (!Device.isDevice) {
    return 'granted';
  }

  await setupNotificationChannel();

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return 'granted';

  const { status } = await Notifications.requestPermissionsAsync();
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionStatus> {
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

function parseTime(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
}

async function scheduleLegacyDaily(
  medication: Medication,
  schedule: Schedule,
  body: string
): Promise<void> {
  const { hour, minute } = parseTime(schedule.time);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'İlaç Hatırlatması',
      body,
      data: { medicationId: medication.id, scheduleId: schedule.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

async function scheduleDateRangeNotifications(
  medication: Medication,
  schedule: Schedule,
  body: string
): Promise<void> {
  if (!schedule.startDate || !schedule.endDate) return;

  const { hour, minute } = parseTime(schedule.time);
  const now = new Date();
  const days = eachDayOfInterval({
    start: parseISO(schedule.startDate),
    end: parseISO(schedule.endDate),
  });

  for (const day of days) {
    const triggerDate = setMinutes(setHours(day, hour), minute);
    if (isBefore(triggerDate, now)) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'İlaç Hatırlatması',
        body,
        data: { medicationId: medication.id, scheduleId: schedule.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
  }
}

export async function scheduleMedicationNotifications(
  medication: Medication
): Promise<void> {
  for (const schedule of medication.schedules) {
    if (!schedule.enabled) continue;

    const body = medication.dose
      ? `${medication.name} — ${medication.dose}`
      : medication.name;

    if (schedule.startDate && schedule.endDate) {
      await scheduleDateRangeNotifications(medication, schedule, body);
    } else if (schedule.daysOfWeek?.length) {
      await scheduleLegacyDaily(medication, schedule, body);
    }
  }
}

export async function cancelMedicationNotifications(medicationId: string): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((item) => item.content.data?.medicationId === medicationId)
      .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier))
  );
}
