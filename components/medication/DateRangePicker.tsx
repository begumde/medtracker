import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';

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
      <Text style={styles.fieldLabel}>{label}</Text>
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
  const [activePicker, setActivePicker] = useState<'start' | 'end' | null>(
    Platform.OS === 'ios' ? 'start' : null
  );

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

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Kullanım tarihleri</Text>
      <Text style={styles.sublabel}>Bu tarihler arasında her gün hatırlatılır</Text>

      <View style={styles.fields}>
        <DateField label="Başlangıç" value={startDate} onPress={() => setActivePicker('start')} />
        <View style={styles.separator}>
          <MaterialCommunityIcons name="arrow-right" size={18} color={colors.textSecondary} />
        </View>
        <DateField label="Bitiş" value={endDate} onPress={() => setActivePicker('end')} />
      </View>

      {Platform.OS === 'ios' ? (
        <View style={styles.iosPickerWrap}>
          <View style={styles.iosPickerTabs}>
            <Pressable
              onPress={() => setActivePicker('start')}
              style={[styles.iosTab, activePicker === 'start' && styles.iosTabActive]}>
              <Text
                style={[styles.iosTabText, activePicker === 'start' && styles.iosTabTextActive]}>
                Başlangıç
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setActivePicker('end')}
              style={[styles.iosTab, activePicker === 'end' && styles.iosTabActive]}>
              <Text style={[styles.iosTabText, activePicker === 'end' && styles.iosTabTextActive]}>
                Bitiş
              </Text>
            </Pressable>
          </View>
          {activePicker ? (
            <DateTimePicker
              value={parseDateString(activePicker === 'start' ? startDate : endDate)}
              mode="date"
              display="spinner"
              onChange={handleChange(activePicker)}
              style={styles.iosPicker}
            />
          ) : null}
        </View>
      ) : null}

      {Platform.OS === 'android' && activePicker === 'start' ? (
        <DateTimePicker
          value={parseDateString(startDate)}
          mode="date"
          display="default"
          onChange={handleChange('start')}
        />
      ) : null}

      {Platform.OS === 'android' && activePicker === 'end' ? (
        <DateTimePicker
          value={parseDateString(endDate)}
          mode="date"
          display="default"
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
    fontWeight: '600',
    color: colors.textPrimary,
  },
  separator: {
    paddingTop: 16,
  },
  iosPickerWrap: {
    marginTop: 12,
    backgroundColor: colors.white,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  iosPickerTabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  iosTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  iosTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primaryStart,
  },
  iosTabText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  iosTabTextActive: {
    color: colors.primaryStart,
    fontWeight: '600',
  },
  iosPicker: {
    height: 180,
  },
});
