import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Redirect, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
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
  const segments = useSegments();
  const completed = useOnboardingStore((s) => s.completed);
  const session = useAuthStore((s) => s.session);

  const inAuth = segments[0] === 'auth';
  const onAuthCallback = inAuth && segments[1] === 'callback';
  const inOnboarding = segments[0] === 'onboarding';
  const isSignedIn = !!session;

  if (!isSignedIn && !inAuth) {
    return <Redirect href="/auth" />;
  }

  if (!isSignedIn && onAuthCallback) {
    // Doğrulama linki işlenirken callback ekranına izin ver
  } else if (isSignedIn && inAuth && !onAuthCallback) {
    if (completed) {
      return <Redirect href="/(tabs)" />;
    }
    return <Redirect href="/onboarding/welcome" />;
  } else if (isSignedIn && onAuthCallback) {
    // Session oluştu; callback kendi yönlendirmesini yapar
  }

  if (isSignedIn && !completed && !inOnboarding && !inAuth) {
    return <Redirect href="/onboarding/welcome" />;
  }

  if (completed && inOnboarding) {
    return <Redirect href="/(tabs)" />;
  }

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
