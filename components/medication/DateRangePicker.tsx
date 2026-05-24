import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text as PaperText } from 'react-native-paper';

import { IosDateTimePickerModal } from '@/components/ui/IosDateTimePickerModal';
import { colors, radii } from '@/constants/theme';
import { formatDateLabel, parseDateString, toDateString } from '@/lib/time';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
}

function DateField({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.field}>
      <PaperText style={styles.fieldLabel}>{label}</PaperText>
      <View style={styles.fieldValueRow}>
        <MaterialCommunityIcons name="calendar" size={20} color={colors.primaryStart} />
        <Text style={styles.fieldValue}>{formatDateLabel(value)}</Text>
        <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
}: DateRangePickerProps) {
  const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(null);

  const handleChange =
    (type: 'start' | 'end') => (event: DateTimePickerEvent, date?: Date) => {
      if (Platform.OS === 'android') {
        setActivePicker(null);
      }
      if (event.type === 'dismissed' || !date) return;

      const next = toDateString(date);
      if (type === 'start') onStartChange(next);
      else onEndChange(next);
    };

  const handleIosConfirm = (date: Date) => {
    const next = toDateString(date);
    if (activePicker === 'start') onStartChange(next);
    else if (activePicker === 'end') onEndChange(next);
    setActivePicker(null);
  };

  const activeDate =
    activePicker === 'start' ? startDate : activePicker === 'end' ? endDate : startDate;

  return (
    <View style={styles.wrap}>
      <PaperText style={styles.label}>Kullanım tarihleri</PaperText>
      <PaperText style={styles.sublabel}>Bu tarihler arasında her gün hatırlatılır</PaperText>

      <View style={styles.fields}>
        <DateField label="Başlangıç" value={startDate} onPress={() => setActivePicker('start')} />
        <View style={styles.separator}>
          <MaterialCommunityIcons name="arrow-right" size={18} color={colors.textSecondary} />
        </View>
        <DateField label="Bitiş" value={endDate} onPress={() => setActivePicker('end')} />
      </View>

      {Platform.OS === 'ios' ? (
        <IosDateTimePickerModal
          visible={activePicker !== null}
          mode="date"
          value={parseDateString(activeDate)}
          title={activePicker === 'start' ? 'Başlangıç tarihi' : 'Bitiş tarihi'}
          onConfirm={handleIosConfirm}
          onDismiss={() => setActivePicker(null)}
        />
      ) : null}

      {Platform.OS === 'android' && activePicker === 'start' ? (
        <DateTimePicker
          value={parseDateString(startDate)}
          mode="date"
          display="calendar"
          onChange={handleChange('start')}
        />
      ) : null}

      {Platform.OS === 'android' && activePicker === 'end' ? (
        <DateTimePicker
          value={parseDateString(endDate)}
          mode="date"
          display="calendar"
          onChange={handleChange('end')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  sublabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  fields: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  field: {
    flex: 1,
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
  separator: {
    paddingTop: 16,
  },
});
