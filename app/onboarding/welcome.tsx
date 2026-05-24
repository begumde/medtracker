import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { HelperText, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ConsentCheckbox } from '@/components/onboarding/ConsentCheckbox';
import { GradientButton } from '@/components/ui/GradientButton';
import { colors, gradients, radii } from '@/constants/theme';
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
  const canContinue = isNameValid && isAgeValid && kvkkAccepted && medicalAccepted;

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
    <View style={styles.root}>
      <LinearGradient
        colors={[colors.primaryStart, colors.primaryEnd, '#6B5FD4']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.hero}>
        <SafeAreaView edges={['top']} style={styles.heroSafe}>
          <View style={styles.decorCircleLarge} />
          <View style={styles.decorCircleSmall} />
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons name="pill" size={48} color="rgba(255,255,255,0.9)" />
          </View>
          <View style={styles.decorDots}>
            <View style={[styles.decorDot, styles.decorDotMd]} />
            <View style={[styles.decorDot, styles.decorDotSm]} />
            <View style={[styles.decorDot, styles.decorDotSm]} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.cardScroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={[colors.white, colors.backgroundEnd]}
            style={styles.card}>
            <View style={styles.dots}>
              <View style={styles.dotActive} />
              <View style={styles.dotInactive} />
              <View style={styles.dotInactive} />
            </View>

            <Text style={styles.title}>MedTrack&apos;e{'\n'}Hoş Geldiniz</Text>
            <Text style={styles.subtitle}>
              İlaçlarınızı kolayca takip edin, hatırlatmalarınızı kaçırmayın
            </Text>

            <View style={styles.form}>
              <TextInput
                label="Adınız"
                value={displayName}
                onChangeText={setDisplayName}
                mode="outlined"
                autoCapitalize="words"
                style={styles.input}
                outlineColor={colors.border}
                activeOutlineColor={colors.primaryStart}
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
                outlineColor={colors.border}
                activeOutlineColor={colors.primaryStart}
              />
              {submitted && !isAgeValid ? (
                <HelperText type="error">Geçerli bir yaş girin (1–120)</HelperText>
              ) : null}

              <ConsentCheckbox
                label="KVKK ve gizlilik politikasını okudum, kabul ediyorum"
                checked={kvkkAccepted}
                onToggle={() => setKvkkAccepted((v) => !v)}
              />
              {submitted && !kvkkAccepted ? (
                <HelperText type="error">Devam etmek için onay gerekli</HelperText>
              ) : null}

              <ConsentCheckbox
                label="Bu uygulama tıbbi tavsiye vermez; ilaç kullanımınız için doktorunuza danışın"
                checked={medicalAccepted}
                onToggle={() => setMedicalAccepted((v) => !v)}
              />
              {submitted && !medicalAccepted ? (
                <HelperText type="error">Devam etmek için onay gerekli</HelperText>
              ) : null}
            </View>

            <GradientButton label="Başlayalım" onPress={handleContinue} disabled={submitted && !canContinue} />
          </LinearGradient>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primaryEnd,
  },
  flex: {
    flex: 1,
  },
  hero: {
    height: '38%',
    minHeight: 260,
    overflow: 'hidden',
  },
  heroSafe: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -40,
    right: -50,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: 20,
    left: 30,
  },
  heroIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorDots: {
    position: 'absolute',
    bottom: 24,
    flexDirection: 'row',
    gap: 8,
  },
  decorDot: {
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  decorDotMd: {
    width: 12,
    height: 12,
  },
  decorDotSm: {
    width: 8,
    height: 8,
  },
  cardScroll: {
    flexGrow: 1,
  },
  card: {
    flex: 1,
    borderTopLeftRadius: radii.screen,
    borderTopRightRadius: radii.screen,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 32,
    marginTop: -30,
    minHeight: '68%',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 24,
  },
  dotActive: {
    width: 25,
    height: 5,
    borderRadius: 13,
    backgroundColor: colors.primaryStart,
  },
  dotInactive: {
    width: 5,
    height: 5,
    borderRadius: 13,
    backgroundColor: colors.primaryStart,
    opacity: 0.35,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 40,
    letterSpacing: -0.8,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.85,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  form: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.white,
  },
});
