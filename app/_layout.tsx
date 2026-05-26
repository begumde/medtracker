import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useMemo } from 'react';
import { PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';

import { AuthProvider } from '@/providers/AuthProvider';
import { createPaperTheme } from '@/lib/paper-theme';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { usePreferencesStore } from '@/store/preferencesStore';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function ThemedApp({ children }: { children: React.ReactNode }) {
  const textSize = usePreferencesStore((s) => s.textSize);
  const theme = useMemo(() => createPaperTheme(textSize), [textSize]);

  return (
    <PaperProvider
      theme={theme}
      settings={{
        icon: (props) => <MaterialCommunityIcons {...props} />,
      }}>
      {children}
    </PaperProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const hydrateOnboarding = useOnboardingStore((s) => s.hydrate);
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const hydratePreferences = usePreferencesStore((s) => s.hydrate);
  const onboardingHydrated = useOnboardingStore((s) => s.isHydrated);
  const authHydrated = useAuthStore((s) => s.isHydrated);
  const preferencesHydrated = usePreferencesStore((s) => s.isHydrated);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    void (async () => {
      await hydrateAuth();
      await hydrateOnboarding();
      await hydratePreferences();
    })();
  }, [hydrateAuth, hydrateOnboarding, hydratePreferences]);

  useEffect(() => {
    if (loaded && onboardingHydrated && authHydrated && preferencesHydrated) {
      SplashScreen.hideAsync();
    }
  }, [loaded, onboardingHydrated, authHydrated, preferencesHydrated]);

  if (!loaded || !onboardingHydrated || !authHydrated || !preferencesHydrated) {
    return null;
  }

  return (
    <ThemedApp>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </ThemedApp>
  );
}

function RootLayoutNav() {
  const router = useRouter();
  const segments = useSegments();
  const completed = useOnboardingStore((s) => s.completed);
  const session = useAuthStore((s) => s.session);
  const lastNavRef = useRef<string | null>(null);

  const inAuth = segments[0] === 'auth';
  const onAuthCallback = inAuth && segments[1] === 'callback';
  const inOnboarding = segments[0] === 'onboarding';
  const isSignedIn = !!session;

  useEffect(() => {
    let target: string | null = null;

    if (!isSignedIn && !inAuth) {
      target = '/auth';
    } else if (isSignedIn && inAuth && !onAuthCallback) {
      target = completed ? '/(tabs)' : '/onboarding/welcome';
    } else if (isSignedIn && !completed && !inOnboarding && !inAuth) {
      target = '/onboarding/welcome';
    } else if (completed && inOnboarding) {
      target = '/(tabs)';
    }

    if (!target || lastNavRef.current === target) return;

    const segmentKey = segments.join('/');
    if (target === '/auth' && segmentKey.startsWith('auth')) return;
    if (target === '/onboarding/welcome' && segmentKey.startsWith('onboarding')) return;
    if (target === '/(tabs)' && (segmentKey === '(tabs)' || segmentKey.startsWith('(tabs)'))) {
      return;
    }

    lastNavRef.current = target;
    router.replace(target);
  }, [isSignedIn, inAuth, onAuthCallback, inOnboarding, completed, segments, router]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="auth" options={{ headerShown: false }} />
      <Stack.Screen name="medication" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
