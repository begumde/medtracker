import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text as PaperText } from 'react-native-paper';

import { IosDateTimePickerModal } from '@/components/ui/IosDateTimePickerModal';
import { colors, radii } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { dateToTimeString, timeStringToDate } from '@/lib/time';

interface TimePickerProps {
  time: string;
  onChange: (time: string) => void;
  /** Üst başlık; verilmezse "Hatırlatma saati" */
  sectionLabel?: string;
  /** Alan etiketi; verilmezse "Saat" */
  fieldLabel?: string;
  /** false ise üst başlık gizlenir (çoklu doz listesinde) */
  showSectionLabel?: boolean;
}

export function TimePicker({
  time,
  onChange,
  sectionLabel = 'Hatırlatma saati',
  fieldLabel = 'Saat',
  showSectionLabel = true,
}: TimePickerProps) {
  const styles = useScaledStyles(createTimePickerStyles);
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

  const pickerTitle = showSectionLabel ? sectionLabel : fieldLabel;

  return (
    <View style={styles.wrap}>
      {showSectionLabel ? <PaperText style={styles.label}>{sectionLabel}</PaperText> : null}
      <Pressable onPress={() => setShowPicker(true)} style={styles.field}>
        <PaperText style={styles.fieldLabelText}>{fieldLabel}</PaperText>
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
          title={pickerTitle}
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

function createTimePickerStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
  wrap: {
    marginBottom: sp(12),
  },
  label: {
    fontSize: fs(14),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  field: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: sp(12),
    paddingVertical: sp(12),
    minHeight: sp(56),
    justifyContent: 'center',
  },
  fieldLabelText: {
    fontSize: fs(11),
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
    fontSize: fs(13),
    lineHeight: fs(18),
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
}
