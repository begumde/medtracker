import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text as PaperText } from 'react-native-paper';

import { IosDateTimePickerModal } from '@/components/ui/IosDateTimePickerModal';
import { colors, radii } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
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
  styles,
}: {
  label: string;
  value: string;
  onPress: () => void;
  styles: ReturnType<typeof createDateRangePickerStyles>;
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
  const styles = useScaledStyles(createDateRangePickerStyles);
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
        <DateField
          label="Başlangıç"
          value={startDate}
          onPress={() => setActivePicker('start')}
          styles={styles}
        />
        <View style={styles.separator}>
          <MaterialCommunityIcons name="arrow-right" size={18} color={colors.textSecondary} />
        </View>
        <DateField
          label="Bitiş"
          value={endDate}
          onPress={() => setActivePicker('end')}
          styles={styles}
        />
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

function createDateRangePickerStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
  wrap: {
    marginBottom: 0,
  },
  label: {
    fontSize: fs(14),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: sp(6),
  },
  sublabel: {
    fontSize: fs(12),
    color: colors.textSecondary,
    marginBottom: sp(12),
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
    paddingHorizontal: sp(12),
    paddingVertical: sp(12),
  },
  fieldLabel: {
    fontSize: fs(11),
    color: colors.textSecondary,
    marginBottom: sp(6),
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
  separator: {
    paddingTop: sp(16),
  },
});
}
