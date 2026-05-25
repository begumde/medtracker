import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import {
  Banner,
  Button,
  Divider,
  HelperText,
  Switch,
  Text,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, gradients } from '@/constants/theme';
import { getNotificationPermissionStatus } from '@/lib/notifications';
import { saveProfile } from '@/lib/storage/profile';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const profile = useOnboardingStore((s) => s.profile);
  const notificationPermission = useOnboardingStore((s) => s.notificationPermission);
  const quietHours = useOnboardingStore((s) => s.quietHours);
  const setProfile = useOnboardingStore((s) => s.setProfile);
  const setQuietHours = useOnboardingStore((s) => s.setQuietHours);
  const reset = useOnboardingStore((s) => s.reset);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [age, setAge] = useState(profile?.age?.toString() ?? '');
  const [quietEnabled, setQuietEnabled] = useState(quietHours?.enabled ?? false);
  const [permission, setPermission] = useState(notificationPermission);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getNotificationPermissionStatus().then(setPermission);
  }, []);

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

    const updated = {
      displayName: displayName.trim(),
      age: ageNumber,
      updatedAt: new Date().toISOString(),
    };
    await saveProfile(updated);
    await setProfile(updated);
    setError('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleQuietHoursToggle = async (enabled: boolean) => {
    setQuietEnabled(enabled);
    await setQuietHours({
      enabled,
      start: quietHours?.start ?? '22:00',
      end: quietHours?.end ?? '08:00',
    });
  };

  const handleSignOut = () => {
    Alert.alert('Çıkış yap', 'Hesabınızdan çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış yap',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/auth');
        },
      },
    ]);
  };

  const handleResetOnboarding = () => {
    Alert.alert(
      'Onboarding\'i tekrar göster',
      'Onboarding akışını sıfırlamak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sıfırla',
          style: 'destructive',
          onPress: async () => {
            await reset();
            router.replace('/onboarding/welcome');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Hesap
          </Text>
          {user?.email ? (
            <Text variant="bodyMedium" style={styles.accountEmail}>
              {user.email}
            </Text>
          ) : null}
          <Button
            mode="outlined"
            onPress={handleSignOut}
            textColor={colors.primaryStart}
            style={styles.button}>
            Çıkış yap
          </Button>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>
            Profil
          </Text>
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
            Profili kaydet
          </Button>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>
            Bildirimler
          </Text>
          {permission === 'denied' ? (
            <Banner visible icon="bell-off" style={styles.banner}>
              Bildirimler kapalı. Cihaz ayarlarından MedTrack için bildirimleri açın.
            </Banner>
          ) : (
            <Text variant="bodyMedium" style={styles.permissionOk}>
              Bildirim durumu: {permission === 'granted' ? 'Açık' : 'Henüz istenmedi'}
            </Text>
          )}

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text variant="titleMedium">Sessiz saatler</Text>
              <Text variant="bodySmall" style={styles.rowHint}>
                {quietHours?.start ?? '22:00'} – {quietHours?.end ?? '08:00'}
              </Text>
            </View>
            <Switch value={quietEnabled} onValueChange={handleQuietHoursToggle} />
          </View>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>
            Geliştirici
          </Text>
          <Button
            mode="outlined"
            onPress={handleResetOnboarding}
            textColor={colors.primaryStart}>
            Onboarding&apos;i tekrar göster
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
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
    color: colors.textPrimary,
  },
  accountEmail: {
    opacity: 0.7,
    marginBottom: 12,
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  button: {
    marginTop: 8,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 24,
    backgroundColor: colors.border,
  },
  banner: {
    marginBottom: 16,
    backgroundColor: '#FEF3C7',
  },
  permissionOk: {
    opacity: 0.7,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowText: {
    flex: 1,
    marginRight: 12,
  },
  rowHint: {
    opacity: 0.6,
    marginTop: 4,
  },
});
