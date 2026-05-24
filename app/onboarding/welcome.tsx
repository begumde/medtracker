import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Button, Checkbox, HelperText, TextInput } from 'react-native-paper';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function WelcomeScreen() {
  const setProfile = useOnboardingStore((s) => s.setProfile);
  const setConsents = useOnboardingStore((s) => s.setConsents);

  const [displayName, setDisplayName] = useState('');
  const [age, setAge] = useState('');
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [medicalAccepted, setMedicalAccepted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const ageNumber = parseInt(age, 10);
  const isAgeValid = !isNaN(ageNumber) && ageNumber >= 1 && ageNumber <= 120;
  const isNameValid = displayName.trim().length >= 2;
  const canContinue =
    isNameValid && isAgeValid && kvkkAccepted && medicalAccepted;

  const handleContinue = async () => {
    setSubmitted(true);
    if (!canContinue) return;

    const now = new Date().toISOString();
    await setProfile({
      displayName: displayName.trim(),
      age: ageNumber,
      updatedAt: now,
    });
    await setConsents({
      kvkkAccepted,
      medicalDisclaimerAccepted: medicalAccepted,
      acceptedAt: now,
    });
    router.push('/onboarding/notifications');
  };

  return (
    <OnboardingScreen
      step={1}
      title="MedTrack'e hoş geldiniz"
      subtitle="İlaçlarınızı takip etmek için birkaç bilgiye ihtiyacımız var."
      footer={
        <Button mode="contained" onPress={handleContinue} style={styles.button}>
          Devam et
        </Button>
      }>
      <TextInput
        label="Adınız"
        value={displayName}
        onChangeText={setDisplayName}
        mode="outlined"
        autoCapitalize="words"
        style={styles.input}
      />
      {submitted && !isNameValid ? (
        <HelperText type="error">Lütfen en az 2 karakter girin</HelperText>
      ) : null}

      <TextInput
        label="Yaşınız"
        value={age}
        onChangeText={setAge}
        mode="outlined"
        keyboardType="number-pad"
        style={styles.input}
      />
      {submitted && !isAgeValid ? (
        <HelperText type="error">Geçerli bir yaş girin (1–120)</HelperText>
      ) : null}

      <Checkbox.Item
        label="KVKK ve gizlilik politikasını okudum, kabul ediyorum"
        status={kvkkAccepted ? 'checked' : 'unchecked'}
        onPress={() => setKvkkAccepted((v) => !v)}
        style={styles.checkboxItem}
        labelStyle={styles.checkboxText}
      />
      {submitted && !kvkkAccepted ? (
        <HelperText type="error">Devam etmek için onay gerekli</HelperText>
      ) : null}

      <Checkbox.Item
        label="Bu uygulama tıbbi tavsiye vermez; ilaç kullanımınız için doktorunuza danışın"
        status={medicalAccepted ? 'checked' : 'unchecked'}
        onPress={() => setMedicalAccepted((v) => !v)}
        style={styles.checkboxItem}
        labelStyle={styles.checkboxText}
      />
      {submitted && !medicalAccepted ? (
        <HelperText type="error">Devam etmek için onay gerekli</HelperText>
      ) : null}
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  checkboxItem: {
    paddingHorizontal: 0,
  },
  checkboxText: {
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    paddingVertical: 4,
  },
});
