import { Stack } from 'expo-router';

export default function MedicationLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="add"
        options={{
          title: 'İlaç Ekle',
          presentation: 'modal',
          headerTintColor: '#4F46E5',
        }}
      />
    </Stack>
  );
}
