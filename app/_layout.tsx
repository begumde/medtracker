import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { MD3LightTheme, PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';

import { AuthProvider } from '@/providers/AuthProvider';
import { useAuthStore } from '@/store/authStore';
import { useOnboardingStore } from '@/store/onboardingStore';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#8B78FF',
    secondary: '#5451D6',
    background: '#F8F6FF',
    surface: '#FFFFFF',
    outline: '#E8E8F0',
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });
  const hydrateOnboarding = useOnboardingStore((s) => s.hydrate);
  const hydrateAuth = useAuthStore((s) => s.hydrate);
  const onboardingHydrated = useOnboardingStore((s) => s.isHydrated);
  const authHydrated = useAuthStore((s) => s.isHydrated);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    void (async () => {
      await hydrateAuth();
      await hydrateOnboarding();
    })();
  }, [hydrateAuth, hydrateOnboarding]);

  useEffect(() => {
    if (loaded && onboardingHydrated && authHydrated) {
      SplashScreen.hideAsync();
    }
  }, [loaded, onboardingHydrated, authHydrated]);

  if (!loaded || !onboardingHydrated || !authHydrated) {
    return null;
  }

  return (
    <PaperProvider
      theme={theme}
      settings={{
        icon: (props) => <MaterialCommunityIcons {...props} />,
      }}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </PaperProvider>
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
