import { addDays } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MedicationScheduleFields } from '@/components/medication/MedicationScheduleFields';
import { colors } from '@/constants/theme';
import {
  areScheduleTimesValid,
  getDefaultTimesForCount,
  type TimesPerDay,
} from '@/lib/medication-schedule';
import { scheduleMedicationNotifications } from '@/lib/notifications';
import { addMedication } from '@/lib/storage/medications';
import { isValidDateRange, toDateString } from '@/lib/time';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function AddMedicationScreen() {
  const notificationPermission = useOnboardingStore((s) => s.notificationPermission);

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [timesPerDay, setTimesPerDay] = useState<TimesPerDay>(1);
  const [times, setTimes] = useState(() => getDefaultTimesForCount(1));
  const [startDate, setStartDate] = useState(toDateString(new Date()));
  const [endDate, setEndDate] = useState(toDateString(addDays(new Date(), 30)));
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const isNameValid = name.trim().length >= 2;
  const isScheduleValid = isValidDateRange(startDate, endDate) && areScheduleTimesValid(times);

  const handleSave = async () => {
    setSubmitted(true);
    if (!isNameValid || !isScheduleValid) return;

    setSaving(true);
    setError('');
    try {
      const medication = await addMedication({
        name: name.trim(),
        dose: dose.trim() || undefined,
        schedules: times.map((time) => ({
          time,
          startDate,
          endDate,
          enabled: true,
        })),
      });

      if (notificationPermission === 'granted') {
        await scheduleMedicationNotifications(medication);
      }

      router.back();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'İlaç kaydedilemedi.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text variant="bodyLarge" style={styles.subtitle}>
            İlaç bilgilerini girin, günde kaç kez alacağınızı ve hatırlatma saatlerini seçin.
          </Text>

          <TextInput
            label="İlaç adı"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
            placeholder="Örn. Parol"
            outlineColor={colors.border}
            activeOutlineColor={colors.primaryStart}
          />
          {submitted && !isNameValid ? (
            <HelperText type="error">İlaç adı en az 2 karakter olmalı</HelperText>
          ) : null}

          <TextInput
            label="Her seferde (opsiyonel)"
            value={dose}
            onChangeText={setDose}
            mode="outlined"
            style={styles.input}
            placeholder="Örn. 1 tablet"
            outlineColor={colors.border}
            activeOutlineColor={colors.primaryStart}
          />

          <MedicationScheduleFields
            times={times}
            timesPerDay={timesPerDay}
            startDate={startDate}
            endDate={endDate}
            onTimesChange={setTimes}
            onTimesPerDayChange={setTimesPerDay}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            submitted={submitted}
          />
        </ScrollView>

        <View style={styles.footer}>
          {error ? <HelperText type="error">{error}</HelperText> : null}
          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            icon="content-save"
            buttonColor={colors.primaryStart}
            style={styles.button}>
            Kaydet
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.backgroundEnd,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 20,
  },
  subtitle: {
    color: colors.textSecondary,
    marginBottom: 20,
    lineHeight: 22,
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  footer: {
    padding: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.backgroundEnd,
  },
  button: {
    paddingVertical: 4,
  },
});
