import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { colors } from '@/constants/theme';

interface IosDateTimePickerModalProps {
  visible: boolean;
  mode: 'date' | 'time';
  value: Date;
  title: string;
  onConfirm: (date: Date) => void;
  onDismiss: () => void;
  is24Hour?: boolean;
  footer?: ReactNode;
}

export function IosDateTimePickerModal({
  visible,
  mode,
  value,
  title,
  onConfirm,
  onDismiss,
  is24Hour,
  footer,
}: IosDateTimePickerModalProps) {
  const [tempValue, setTempValue] = useState(value);

  useEffect(() => {
    if (visible) {
      setTempValue(value);
    }
  }, [visible, value]);

  const handleChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (date) setTempValue(date);
  };

  const handleConfirm = () => {
    onConfirm(tempValue);
  };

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
            <Pressable onPress={handleConfirm} hitSlop={12}>
              <Text style={styles.confirm}>Tamam</Text>
            </Pressable>
          </View>
          <DateTimePicker
            value={tempValue}
            mode={mode}
            display="spinner"
            locale="tr-TR"
            is24Hour={is24Hour}
            onChange={handleChange}
            style={styles.picker}
          />
          {footer}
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
