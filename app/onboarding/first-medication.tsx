import { addDays } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';

import { MedicationScheduleFields } from '@/components/medication/MedicationScheduleFields';
import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import { scheduleMedicationNotifications } from '@/lib/notifications';
import { addMedication } from '@/lib/storage/medications';
import { isValidDateRange, isValidTime, toDateString } from '@/lib/time';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function FirstMedicationScreen() {
  const markCompleted = useOnboardingStore((s) => s.markCompleted);
  const notificationPermission = useOnboardingStore((s) => s.notificationPermission);

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [time, setTime] = useState('08:00');
  const [startDate, setStartDate] = useState(toDateString(new Date()));
  const [endDate, setEndDate] = useState(toDateString(addDays(new Date(), 30)));
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isNameValid = name.trim().length >= 2;
  const isScheduleValid = isValidTime(time) && isValidDateRange(startDate, endDate);

  const finishOnboarding = async () => {
    await markCompleted();
    router.replace('/(tabs)');
  };

  const handleAddMedication = async () => {
    setSubmitted(true);
    if (!isNameValid || !isScheduleValid) return;

    setSaving(true);
    try {
      const medication = await addMedication({
        name: name.trim(),
        dose: dose.trim() || undefined,
        schedules: [
          {
            time,
            startDate,
            endDate,
            enabled: true,
          },
        ],
      });

      if (notificationPermission === 'granted') {
        await scheduleMedicationNotifications(medication);
      }

      await finishOnboarding();
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingScreen
      step={3}
      title="İlk ilacınız"
      subtitle="İsterseniz şimdi bir ilaç ekleyin veya daha sonra devam edin."
      footer={
        <View style={styles.footer}>
          <Button
            mode="contained"
            onPress={handleAddMedication}
            loading={saving}
            disabled={saving}
            style={styles.button}
            icon="check-circle">
            İlacı kaydet ve başla
          </Button>
          <Button mode="outlined" onPress={finishOnboarding} disabled={saving}>
            Sonra eklerim
          </Button>
        </View>
      }>
      <TextInput
        label="İlaç adı"
        value={name}
        onChangeText={setName}
        mode="outlined"
        style={styles.input}
        placeholder="Örn. Parol"
      />
      {submitted && !isNameValid ? (
        <HelperText type="error">İlaç adı en az 2 karakter olmalı</HelperText>
      ) : null}

      <TextInput
        label="Doz (opsiyonel)"
        value={dose}
        onChangeText={setDose}
        mode="outlined"
        style={styles.input}
        placeholder="Örn. 1 tablet"
      />

      <MedicationScheduleFields
        time={time}
        startDate={startDate}
        endDate={endDate}
        onTimeChange={setTime}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        submitted={submitted}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    gap: 8,
  },
  button: {
    paddingVertical: 4,
    backgroundColor: '#8B78FF',
  },
});
