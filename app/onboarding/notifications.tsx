import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Text } from 'react-native-paper';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from '@/lib/notifications';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function NotificationsScreen() {
  const setNotificationPermission = useOnboardingStore((s) => s.setNotificationPermission);

  const [permissionDenied, setPermissionDenied] = useState(false);
  const [loading, setLoading] = useState(false);

  const goNext = () => router.push('/onboarding/first-medication');

  const handleRequestPermission = async () => {
    setLoading(true);
    const status = await requestNotificationPermission();
    await setNotificationPermission(status);
    setPermissionDenied(status === 'denied');
    setLoading(false);
  };

  const handleContinue = async () => {
    const current = await getNotificationPermissionStatus();
    if (current === 'undetermined') {
      await handleRequestPermission();
    } else {
      await setNotificationPermission(current);
      setPermissionDenied(current === 'denied');
    }

    goNext();
  };

  const handleSkip = async () => {
    const current = await getNotificationPermissionStatus();
    await setNotificationPermission(current);
    goNext();
  };

  return (
    <OnboardingScreen
      step={2}
      title="Hatırlatmalar"
      subtitle="İlaç saatlerinizde bildirim alabilmeniz için izin vermeniz gerekir."
      footer={
        <View style={styles.footer}>
          <Button
            mode="contained"
            onPress={handleContinue}
            loading={loading}
            style={styles.button}
            icon="bell-ring">
            Bildirim izni ver
          </Button>
          <Button mode="text" onPress={handleSkip} style={styles.skip}>
            Atla
          </Button>
        </View>
      }>
      {permissionDenied ? (
        <Banner visible icon="bell-off" style={styles.banner}>
          Bildirimler kapalı — hatırlatma alamazsınız. Ayarlardan daha sonra
          açabilirsiniz.
        </Banner>
      ) : null}

      <Text variant="bodyMedium" style={styles.hint}>
        Her ilaç için belirlediğiniz saatte bildirim gönderilir.
      </Text>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: 4,
  },
  button: {
    paddingVertical: 4,
    backgroundColor: '#4F46E5',
  },
  skip: {
    marginTop: 4,
  },
  banner: {
    marginBottom: 16,
  },
  hint: {
    opacity: 0.75,
    lineHeight: 22,
  },
});
