import { StyleSheet, View } from 'react-native';
import { HelperText, Text } from 'react-native-paper';

import { DateRangePicker } from '@/components/medication/DateRangePicker';
import { TimePicker } from '@/components/medication/TimePicker';
import { TimesPerDayPicker } from '@/components/medication/TimesPerDayPicker';
import { colors } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { getDefaultTimesForCount, hasDuplicateTimes } from '@/lib/medication-schedule';
import { isValidDateRange, isValidTime } from '@/lib/time';

interface MedicationScheduleFieldsProps {
  times: string[];
  timesPerDay: number;
  startDate: string;
  endDate: string;
  onTimesChange: (times: string[]) => void;
  onTimesPerDayChange: (count: number) => void;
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

  const handleFrequencyChange = (count: number) => {
    onTimesPerDayChange(count);
    onTimesChange(getDefaultTimesForCount(count));
  };

  const handleTimeChange = (index: number, time: string) => {
    const next = [...times];
    next[index] = time;
    onTimesChange(next);
  };

  return (
    <>
      <View style={styles.sectionFirst}>
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartChange={onStartDateChange}
          onEndChange={onEndDateChange}
        />
        {submitted && !hasValidDates ? (
          <HelperText type="error">Bitiş tarihi başlangıçtan önce olamaz</HelperText>
        ) : null}
      </View>

      <View style={styles.section}>
        <TimesPerDayPicker value={timesPerDay} onChange={handleFrequencyChange} />
      </View>

      <View style={styles.section}>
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
      </View>
    </>
  );
}

function createScheduleFieldStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
    sectionFirst: {
      marginTop: sp(24),
    },
    section: {
      marginTop: sp(24),
    },
    timesSectionLabel: {
      fontSize: fs(14),
      fontWeight: '600',
      color: colors.textPrimary,
      marginBottom: sp(10),
    },
    hint: {
      color: colors.textSecondary,
      marginTop: sp(8),
      fontSize: fs(12),
      lineHeight: fs(18),
    },
  });
}
