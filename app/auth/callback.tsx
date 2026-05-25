import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import {
  createSessionFromAuthUrl,
  isAuthVerificationUrl,
  waitMinDisplayTime,
} from '@/lib/auth/callback';
import { colors } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';

type CallbackStatus = 'loading' | 'success' | 'error';

export default function AuthCallbackScreen() {
  const completed = useOnboardingStore((s) => s.completed);
  const linkingUrl = Linking.useURL();
  const [status, setStatus] = useState<CallbackStatus>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    const startedAt = Date.now();
    let sessionPollId: ReturnType<typeof setInterval> | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const navigateNext = () => {
      router.replace(completed ? '/(tabs)' : '/onboarding/welcome');
    };

    const finishSuccess = async () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setStatus('success');
      setMessage(null);
      await waitMinDisplayTime(startedAt);
      navigateNext();
    };

    const finishError = async (errorMessage: string) => {
      if (finishedRef.current) return;

      if (useAuthStore.getState().session) {
        await finishSuccess();
        return;
      }

      finishedRef.current = true;
      setStatus('error');
      setMessage(errorMessage);
      await waitMinDisplayTime(startedAt);
    };

    const tryVerificationUrl = async (url: string) => {
      if (!isAuthVerificationUrl(url)) return false;

      const result = await createSessionFromAuthUrl(url);
      if (result.ok) {
        await finishSuccess();
        return true;
      }

      await finishError(result.message);
      return true;
    };

    const subscription = Linking.addEventListener('url', ({ url }) => {
      void tryVerificationUrl(url);
    });

    sessionPollId = setInterval(() => {
      if (useAuthStore.getState().session) {
        void finishSuccess();
      }
    }, 250);

    timeoutId = setTimeout(() => {
      void finishError('Doğrulama bağlantısı bulunamadı veya süresi doldu.');
    }, 10000);

    void (async () => {
      if (linkingUrl && (await tryVerificationUrl(linkingUrl))) return;

      const initial = await Linking.getInitialURL();
      if (initial && initial !== linkingUrl && (await tryVerificationUrl(initial))) return;
    })();

    return () => {
      subscription.remove();
      if (sessionPollId) clearInterval(sessionPollId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [completed, linkingUrl]);

  return (
    <View style={styles.container}>
      {status === 'error' ? (
        <>
          <Text variant="titleMedium" style={styles.title}>
            Doğrulama başarısız
          </Text>
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
          <Button
            mode="contained"
            onPress={() => router.replace('/auth/sign-in')}
            buttonColor={colors.primaryStart}>
            Giriş ekranına dön
          </Button>
        </>
      ) : status === 'success' ? (
        <>
          <Text variant="titleMedium" style={styles.titleSuccess}>
            E-postanız doğrulandı
          </Text>
          <Text variant="bodyMedium" style={styles.loading}>
            Yönlendiriliyorsunuz…
          </Text>
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.primaryStart} />
          <Text variant="bodyMedium" style={styles.loading}>
            Hesabınız doğrulanıyor…
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
    backgroundColor: colors.backgroundEnd,
  },
  title: {
    fontWeight: '600',
    textAlign: 'center',
  },
  titleSuccess: {
    fontWeight: '600',
    textAlign: 'center',
    color: colors.primaryStart,
  },
  message: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  loading: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
