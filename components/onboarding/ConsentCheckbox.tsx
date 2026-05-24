import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

interface ConsentCheckboxProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

export function ConsentCheckbox({ label, checked, onToggle }: ConsentCheckboxProps) {
  return (
    <Pressable
      style={styles.row}
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}>
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
        ) : null}
      </View>
      <Text variant="bodyMedium" style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4F46E5',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  label: {
    flex: 1,
    color: '#1F2340',
    lineHeight: 22,
  },
});
