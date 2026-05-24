import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, Button, Switch, Text } from 'react-native-paper';

import { OnboardingScreen } from '@/components/onboarding/OnboardingScreen';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from '@/lib/notifications';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function NotificationsScreen() {
  const setNotificationPermission = useOnboardingStore((s) => s.setNotificationPermission);
  const setQuietHours = useOnboardingStore((s) => s.setQuietHours);

  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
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
    if (quietHoursEnabled) {
      await setQuietHours({ enabled: true, start: '22:00', end: '08:00' });
    } else {
      await setQuietHours({ enabled: false, start: '22:00', end: '08:00' });
    }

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
    if (quietHoursEnabled) {
      await setQuietHours({ enabled: true, start: '22:00', end: '08:00' });
    }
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

      <View style={styles.quietHours}>
        <View style={styles.quietHoursText}>
          <Text variant="titleMedium">Sessiz saatler</Text>
          <Text variant="bodyMedium" style={styles.quietHoursHint}>
            22:00 – 08:00 arası bildirim gönderme (opsiyonel)
          </Text>
        </View>
        <Switch value={quietHoursEnabled} onValueChange={setQuietHoursEnabled} />
      </View>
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
  quietHours: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDE4FF',
  },
  quietHoursText: {
    flex: 1,
    marginRight: 12,
  },
  quietHoursHint: {
    opacity: 0.7,
    marginTop: 4,
  },
});
