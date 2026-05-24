import { StyleSheet } from 'react-native';
import { HelperText, Text } from 'react-native-paper';

import { DateRangePicker } from '@/components/medication/DateRangePicker';
import { TimePicker } from '@/components/medication/TimePicker';
import { colors } from '@/constants/theme';
import { isValidDateRange, isValidTime } from '@/lib/time';

interface MedicationScheduleFieldsProps {
  time: string;
  startDate: string;
  endDate: string;
  onTimeChange: (time: string) => void;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  submitted?: boolean;
}

export function MedicationScheduleFields({
  time,
  startDate,
  endDate,
  onTimeChange,
  onStartDateChange,
  onEndDateChange,
  submitted,
}: MedicationScheduleFieldsProps) {
  const hasValidDates = isValidDateRange(startDate, endDate);
  const hasValidTime = isValidTime(time);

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

      <TimePicker time={time} onChange={onTimeChange} />
      {submitted && !hasValidTime ? (
        <HelperText type="error">Geçerli bir saat seçin</HelperText>
      ) : null}

      <Text variant="bodySmall" style={styles.hint}>
        Seçtiğiniz tarih aralığında her gün bu saatte takvimde görünür
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    color: colors.textSecondary,
    marginTop: 4,
  },
});
