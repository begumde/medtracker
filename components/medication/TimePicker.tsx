import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';

import { colors, radii } from '@/constants/theme';
import { dateToTimeString, timeStringToDate } from '@/lib/time';

interface TimePickerProps {
  time: string;
  onChange: (time: string) => void;
}

export function TimePicker({ time, onChange }: TimePickerProps) {
  const [showPicker, setShowPicker] = useState(Platform.OS === 'ios');

  const handleChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (event.type === 'dismissed' || !date) return;
    onChange(dateToTimeString(date));
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Hatırlatma saati</Text>
      <Pressable onPress={() => setShowPicker(true)} style={styles.field}>
        <MaterialCommunityIcons name="clock-outline" size={22} color={colors.primaryStart} />
        <Text style={styles.fieldValue}>{time}</Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textSecondary} />
      </Pressable>

      {showPicker ? (
        <View style={styles.pickerWrap}>
          <DateTimePicker
            value={timeStringToDate(time)}
            mode="time"
            is24Hour
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleChange}
            style={Platform.OS === 'ios' ? styles.iosPicker : undefined}
          />
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  fieldValue: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  pickerWrap: {
    marginTop: 12,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  iosPicker: {
    height: 180,
  },
});
