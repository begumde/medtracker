import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Divider, HelperText, Text, TextInput } from 'react-native-paper';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import { scheduleMedicationNotifications } from '@/lib/notifications';
import { addMedication } from '@/lib/storage/medications';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function FirstMedicationScreen() {
  const markCompleted = useOnboardingStore((s) => s.markCompleted);
  const notificationPermission = useOnboardingStore((s) => s.notificationPermission);

  const [name, setName] = useState('');
  const [dose, setDose] = useState('');
  const [time, setTime] = useState('08:00');
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isNameValid = name.trim().length >= 2;
  const isTimeValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

  const finishOnboarding = async () => {
    await markCompleted();
    router.replace('/(tabs)');
  };

  const handleAddMedication = async () => {
    setSubmitted(true);
    if (!isNameValid || !isTimeValid) return;

    setSaving(true);
    try {
      const medication = await addMedication({
        name: name.trim(),
        dose: dose.trim() || undefined,
        schedules: [
          {
            time,
            daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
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
            style={styles.button}>
            İlacı kaydet ve başla
          </Button>
          <Button mode="outlined" onPress={finishOnboarding} disabled={saving}>
            Sonra eklerim
          </Button>

          <Divider style={styles.divider} />
          <Text variant="labelLarge" style={styles.accountLabel}>
            Hesap (opsiyonel)
          </Text>
          <Text variant="bodySmall" style={styles.accountHint}>
            Verilerinizi cihazlar arasında senkronize etmek için hesap oluşturabilirsiniz.
          </Text>
          <Button mode="text" onPress={finishOnboarding} disabled={saving}>
            Misafir olarak devam et
          </Button>
          <Button
            mode="text"
            onPress={() => router.push('/auth/sign-up')}
            disabled={saving}>
            Hesap oluştur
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

      <TextInput
        label="Hatırlatma saati"
        value={time}
        onChangeText={setTime}
        mode="outlined"
        style={styles.input}
        placeholder="08:00"
        keyboardType="numbers-and-punctuation"
      />
      {submitted && !isTimeValid ? (
        <HelperText type="error">Geçerli saat formatı: SS:DD (örn. 08:00)</HelperText>
      ) : null}

      <Text variant="bodySmall" style={styles.hint}>
        Varsayılan: her gün hatırlatma
      </Text>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  hint: {
    opacity: 0.6,
    marginTop: 4,
  },
  footer: {
    gap: 8,
  },
  button: {
    paddingVertical: 4,
  },
  divider: {
    marginVertical: 8,
  },
  accountLabel: {
    textAlign: 'center',
  },
  accountHint: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 4,
  },
});
