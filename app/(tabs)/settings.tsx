import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Banner, Button, Divider, Switch, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, gradients } from '@/constants/theme';
import { getNotificationPermissionStatus } from '@/lib/notifications';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { usePreferencesStore } from '@/store/preferencesStore';

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const notificationPermission = useOnboardingStore((s) => s.notificationPermission);
  const reset = useOnboardingStore((s) => s.reset);
  const textSize = usePreferencesStore((s) => s.textSize);
  const setTextSize = usePreferencesStore((s) => s.setTextSize);

  const [permission, setPermission] = useState(notificationPermission);
  const isLargeText = textSize === 'large';

  useEffect(() => {
    getNotificationPermissionStatus().then(setPermission);
  }, []);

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
          <Text variant="headlineSmall" style={styles.pageTitle}>
            Ayarlar
          </Text>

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
          <Text variant="bodySmall" style={styles.notificationHint}>
            İlaçlarınız için planladığınız saatlerde bildirim gönderilir.
          </Text>

          <Divider style={styles.divider} />

          <Text variant="titleLarge" style={styles.sectionTitle}>
            Görünüm
          </Text>
          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text variant="bodyLarge" style={styles.switchTitle}>
                Büyük yazı modu
              </Text>
              <Text variant="bodySmall" style={styles.switchHint}>
                Yaşlı kullanıcılar için yazılar ve dokunma alanları büyütülür.
              </Text>
            </View>
            <Switch
              value={isLargeText}
              onValueChange={(value) => void setTextSize(value ? 'large' : 'normal')}
            />
          </View>

          <Divider style={styles.divider} />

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
  pageTitle: {
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 20,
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
    marginBottom: 8,
  },
  notificationHint: {
    opacity: 0.6,
    lineHeight: 20,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  switchText: {
    flex: 1,
  },
  switchTitle: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  switchHint: {
    opacity: 0.65,
    marginTop: 4,
    lineHeight: 20,
  },
});
