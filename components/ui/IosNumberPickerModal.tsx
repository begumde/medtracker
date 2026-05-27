import { Picker } from '@react-native-picker/picker';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { colors } from '@/constants/theme';

interface IosNumberPickerModalProps {
  visible: boolean;
  value: number;
  min: number;
  max: number;
  title: string;
  formatLabel?: (value: number) => string;
  onConfirm: (value: number) => void;
  onDismiss: () => void;
}

export function IosNumberPickerModal({
  visible,
  value,
  min,
  max,
  title,
  formatLabel = (n) => String(n),
  onConfirm,
  onDismiss,
}: IosNumberPickerModalProps) {
  const [tempValue, setTempValue] = useState(value);
  const options = useMemo(
    () => Array.from({ length: max - min + 1 }, (_, index) => min + index),
    [min, max]
  );

  useEffect(() => {
    if (visible) {
      setTempValue(value);
    }
  }, [visible, value]);

  if (Platform.OS !== 'ios') return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <Pressable style={styles.backdrop} onPress={onDismiss}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.header}>
            <Pressable onPress={onDismiss} hitSlop={12}>
              <Text style={styles.cancel}>İptal</Text>
            </Pressable>
            <Text style={styles.title}>{title}</Text>
            <Pressable onPress={() => onConfirm(tempValue)} hitSlop={12}>
              <Text style={styles.confirm}>Tamam</Text>
            </Pressable>
          </View>
          <Picker selectedValue={tempValue} onValueChange={setTempValue} style={styles.picker}>
            {options.map((option) => (
              <Picker.Item key={option} label={formatLabel(option)} value={option} />
            ))}
          </Picker>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 12, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cancel: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  confirm: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryStart,
  },
  picker: {
    height: 200,
  },
});
