import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text as PaperText } from 'react-native-paper';

import { IosDateTimePickerModal } from '@/components/ui/IosDateTimePickerModal';
import { colors, radii } from '@/constants/theme';
import { dateToTimeString, timeStringToDate } from '@/lib/time';

interface TimePickerProps {
  time: string;
  onChange: (time: string) => void;
}

export function TimePicker({ time, onChange }: TimePickerProps) {
  const [showPicker, setShowPicker] = useState(false);

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'dismissed' || !date) return;
    onChange(dateToTimeString(date));
  };

  const handleIosConfirm = (date: Date) => {
    onChange(dateToTimeString(date));
    setShowPicker(false);
  };

  return (
    <View style={styles.wrap}>
      <PaperText style={styles.label}>Hatırlatma saati</PaperText>
      <Pressable onPress={() => setShowPicker(true)} style={styles.field}>
        <PaperText style={styles.fieldLabel}>Saat</PaperText>
        <View style={styles.fieldValueRow}>
          <MaterialCommunityIcons name="clock-outline" size={20} color={colors.primaryStart} />
          <Text style={styles.fieldValue}>{time}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textSecondary} />
        </View>
      </Pressable>

      {Platform.OS === 'ios' ? (
        <IosDateTimePickerModal
          visible={showPicker}
          mode="time"
          value={timeStringToDate(time)}
          title="Hatırlatma saati"
          is24Hour
          onConfirm={handleIosConfirm}
          onDismiss={() => setShowPicker(false)}
        />
      ) : null}

      {Platform.OS === 'android' && showPicker ? (
        <DateTimePicker
          value={timeStringToDate(time)}
          mode="time"
          is24Hour
          display="default"
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  field: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  fieldLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  fieldValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fieldValue: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
