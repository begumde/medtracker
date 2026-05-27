import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export default function ReferenceLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primaryStart,
        headerBackTitle: 'Geri',
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ title: 'İlaç Detayı' }} />
    </Stack>
  );
}
