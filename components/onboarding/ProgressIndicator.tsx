import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps?: number;
}

export function ProgressIndicator({ currentStep, totalSteps = 3 }: ProgressIndicatorProps) {
  return (
    <View style={styles.container}>
      <Text variant="labelMedium" style={styles.label}>
        Adım {currentStep}/{totalSteps}
      </Text>
      <View style={styles.dots}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <View
            key={i}
            style={[styles.dot, i < currentStep ? styles.dotActive : styles.dotInactive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    color: '#6B7280',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 26,
    height: 8,
    borderRadius: 99,
  },
  dotActive: {
    backgroundColor: '#4F46E5',
  },
  dotInactive: {
    backgroundColor: '#DDE4FF',
  },
});
