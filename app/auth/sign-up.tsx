import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

export default function SignUpScreen() {
  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        Yakında
      </Text>
      <Text variant="bodyLarge" style={styles.subtitle}>
        E-posta ile hesap oluşturma Faz 2&apos;de eklenecek. Şimdilik misafir
        modunda devam edebilirsiniz.
      </Text>
      <Button mode="contained" onPress={() => router.back()}>
        Geri dön
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#F8FAFC',
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
});
