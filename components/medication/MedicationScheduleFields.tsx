import { Pressable, StyleSheet, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';

import { DateRangePicker } from '@/components/medication/DateRangePicker';
import { TimePicker } from '@/components/medication/TimePicker';
import { colors, radii } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import {
  TIMES_PER_DAY_OPTIONS,
  type TimesPerDay,
  hasDuplicateTimes,
  resizeScheduleTimes,
} from '@/lib/medication-schedule';
import { isValidDateRange, isValidTime } from '@/lib/time';

interface MedicationScheduleFieldsProps {
  times: string[];
  timesPerDay: TimesPerDay;
  startDate: string;
  endDate: string;
  onTimesChange: (times: string[]) => void;
  onTimesPerDayChange: (count: TimesPerDay) => void;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  submitted?: boolean;
}

export function MedicationScheduleFields({
  times,
  timesPerDay,
  startDate,
  endDate,
  onTimesChange,
  onTimesPerDayChange,
  onStartDateChange,
  onEndDateChange,
  submitted,
}: MedicationScheduleFieldsProps) {
  const styles = useScaledStyles(createScheduleFieldStyles);
  const hasValidDates = isValidDateRange(startDate, endDate);
  const hasValidTimes = times.length > 0 && times.every(isValidTime);
  const hasDuplicates = hasDuplicateTimes(times);

  const handleFrequencyChange = (count: TimesPerDay) => {
    onTimesPerDayChange(count);
    onTimesChange(resizeScheduleTimes(times, count));
  };

  const handleTimeChange = (index: number, time: string) => {
    const next = [...times];
    next[index] = time;
    onTimesChange(next);
  };

  return (
    <>
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onStartChange={onStartDateChange}
        onEndChange={onEndDateChange}
      />
      {submitted && !hasValidDates ? (
        <HelperText type="error">Bitiş tarihi başlangıçtan önce olamaz</HelperText>
      ) : null}

      <View style={styles.frequencyWrap}>
        <Text style={styles.frequencyLabel}>Günde kaç kez</Text>
        <View style={styles.frequencyRow}>
          {TIMES_PER_DAY_OPTIONS.map((count) => {
            const selected = timesPerDay === count;
            return (
              <Pressable
                key={count}
                onPress={() => handleFrequencyChange(count)}
                style={[styles.frequencyPill, selected && styles.frequencyPillActive]}>
                <Text style={[styles.frequencyText, selected && styles.frequencyTextActive]}>
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Text style={styles.timesSectionLabel}>
        {timesPerDay === 1 ? 'Hatırlatma saati' : 'Hatırlatma saatleri'}
      </Text>

      {times.map((time, index) => (
        <TimePicker
          key={index}
          time={time}
          onChange={(value) => handleTimeChange(index, value)}
          showSectionLabel={false}
          fieldLabel={timesPerDay === 1 ? 'Saat' : `${index + 1}. doz`}
        />
      ))}

      {submitted && !hasValidTimes ? (
        <HelperText type="error">Geçerli bir saat seçin</HelperText>
      ) : null}
      {submitted && hasValidTimes && hasDuplicates ? (
        <HelperText type="error">Aynı saat birden fazla seçilemez</HelperText>
      ) : null}

      <Text variant="bodySmall" style={styles.hint}>
        {timesPerDay === 1
          ? 'Seçtiğiniz tarih aralığında her gün bu saatte takvimde görünür'
          : 'Seçtiğiniz tarih aralığında her gün bu saatlerde takvimde görünür'}
      </Text>
    </>
  );
}

function createScheduleFieldStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
  frequencyWrap: {
    marginBottom: 16,
  },
  frequencyLabel: {
    fontSize: fs(14),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  frequencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  frequencyPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sp(12),
    minHeight: sp(48),
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  frequencyPillActive: {
    borderColor: colors.primaryStart,
    backgroundColor: colors.primaryStart,
  },
  frequencyText: {
    fontSize: fs(16),
    fontWeight: '600',
    color: colors.textPrimary,
  },
  frequencyTextActive: {
    color: colors.white,
  },
  timesSectionLabel: {
    fontSize: fs(14),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  hint: {
    color: colors.textSecondary,
    marginTop: 4,
    fontSize: fs(12),
    lineHeight: fs(18),
  },
});
}
