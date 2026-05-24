import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';

import { getMedications } from '@/lib/storage/medications';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { Medication } from '@/types';

export default function HomeScreen() {
  const profile = useOnboardingStore((s) => s.profile);
  const [medications, setMedications] = useState<Medication[]>([]);

  const loadMedications = useCallback(async () => {
    const data = await getMedications();
    setMedications(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMedications();
    }, [loadMedications])
  );

  const greeting = profile?.displayName
    ? `Merhaba, ${profile.displayName}`
    : 'Merhaba';

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.greeting}>
        {greeting}
      </Text>
      <Text variant="bodyLarge" style={styles.subtitle}>
        Bugünkü ilaçlarınız
      </Text>

      {medications.length === 0 ? (
        <View style={styles.empty}>
          <Text variant="titleMedium" style={styles.emptyTitle}>
            Henüz ilaç eklenmedi
          </Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            İlaç ekleyerek hatırlatmalarınızı başlatabilirsiniz.
          </Text>
          <Button mode="contained" icon="plus" style={styles.emptyButton}>
            İlk ilacını ekle
          </Button>
        </View>
      ) : (
        <FlatList
          data={medications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium">{item.name}</Text>
                {item.dose ? (
                  <Text variant="bodyMedium" style={styles.dose}>
                    {item.dose}
                  </Text>
                ) : null}
                <Text variant="bodySmall" style={styles.schedule}>
                  {item.schedules
                    .filter((s) => s.enabled)
                    .map((s) => s.time)
                    .join(', ')}
                </Text>
              </Card.Content>
            </Card>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  greeting: {
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    opacity: 0.7,
    marginBottom: 24,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    opacity: 0.7,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  emptyButton: {
    paddingHorizontal: 16,
  },
  list: {
    gap: 12,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#fff',
  },
  dose: {
    opacity: 0.7,
    marginTop: 4,
  },
  schedule: {
    opacity: 0.6,
    marginTop: 8,
  },
});
