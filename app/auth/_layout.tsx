import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="sign-up"
        options={{ title: 'Hesap Oluştur', presentation: 'modal' }}
      />
    </Stack>
  );
}
