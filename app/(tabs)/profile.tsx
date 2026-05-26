import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ProfileAvatarPicker,
  refreshProfileAvatarUrl,
} from '@/components/profile/ProfileAvatarPicker';
import { colors, gradients } from '@/constants/theme';
import { saveProfile } from '@/lib/storage/profile';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { UserProfile } from '@/types';

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const profile = useOnboardingStore((s) => s.profile);
  const setProfile = useOnboardingStore((s) => s.setProfile);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [age, setAge] = useState(profile?.age?.toString() ?? '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDisplayName(profile?.displayName ?? '');
    setAge(profile?.age?.toString() ?? '');
  }, [profile?.displayName, profile?.age]);

  useFocusEffect(
    useCallback(() => {
      if (!profile?.avatarPath) return;
      void refreshProfileAvatarUrl(profile).then((next) => {
        if (next.avatarUrl !== profile.avatarUrl) {
          void setProfile(next);
        }
      });
    }, [profile, setProfile])
  );

  const handleAvatarChange = async (next: UserProfile) => {
    await saveProfile(next);
    await setProfile(next);
  };

  const handleSaveProfile = async () => {
    const ageNumber = parseInt(age, 10);
    if (displayName.trim().length < 2) {
      setError('İsim en az 2 karakter olmalı');
      return;
    }
    if (isNaN(ageNumber) || ageNumber < 1 || ageNumber > 120) {
      setError('Geçerli bir yaş girin (1–120)');
      return;
    }

    const updated: UserProfile = {
      displayName: displayName.trim(),
      age: ageNumber,
      updatedAt: new Date().toISOString(),
      avatarPath: profile?.avatarPath ?? null,
      avatarUrl: profile?.avatarUrl ?? null,
    };
    await saveProfile(updated);
    await setProfile(updated);
    setError('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const ageNumber = parseInt(age, 10);
  const avatarProfile: UserProfile = {
    displayName: displayName.trim() || profile?.displayName || 'Kullanıcı',
    age: !isNaN(ageNumber) && ageNumber >= 1 ? ageNumber : (profile?.age ?? 18),
    updatedAt: profile?.updatedAt ?? new Date().toISOString(),
    avatarPath: profile?.avatarPath ?? null,
    avatarUrl: profile?.avatarUrl ?? null,
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <Text variant="headlineSmall" style={styles.pageTitle}>
            Profil
          </Text>

          {user?.email ? (
            <Text variant="bodyMedium" style={styles.email}>
              {user.email}
            </Text>
          ) : null}

          {user ? (
            <ProfileAvatarPicker profile={avatarProfile} onProfileChange={handleAvatarChange} />
          ) : null}

          <TextInput
            label="Adınız"
            value={displayName}
            onChangeText={setDisplayName}
            mode="outlined"
            style={styles.input}
            outlineColor={colors.border}
            activeOutlineColor={colors.primaryStart}
          />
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
          {error ? <HelperText type="error">{error}</HelperText> : null}
          {saved ? <HelperText type="info">Profil kaydedildi</HelperText> : null}
          <Button
            mode="contained"
            onPress={handleSaveProfile}
            buttonColor={colors.primaryStart}
            style={styles.button}>
            Kaydet
          </Button>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.backgroundEnd,
  },
  root: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  pageTitle: {
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  email: {
    opacity: 0.7,
    marginBottom: 8,
    textAlign: 'center',
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  button: {
    marginTop: 8,
  },
});
