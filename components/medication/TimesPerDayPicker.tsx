import { Picker } from '@react-native-picker/picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Text as PaperText } from 'react-native-paper';

import { IosNumberPickerModal } from '@/components/ui/IosNumberPickerModal';
import { colors, radii } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { MAX_TIMES_PER_DAY, MIN_TIMES_PER_DAY } from '@/lib/medication-schedule';

interface TimesPerDayPickerProps {
  value: number;
  onChange: (value: number) => void;
}

function formatTimesPerDayLabel(count: number): string {
  return `${count} kez`;
}

export function TimesPerDayPicker({ value, onChange }: TimesPerDayPickerProps) {
  const styles = useScaledStyles(createTimesPerDayPickerStyles);
  const [showPicker, setShowPicker] = useState(false);
  const [androidTemp, setAndroidTemp] = useState(value);
  const options = useMemo(
    () =>
      Array.from(
        { length: MAX_TIMES_PER_DAY - MIN_TIMES_PER_DAY + 1 },
        (_, index) => MIN_TIMES_PER_DAY + index
      ),
    []
  );

  useEffect(() => {
    if (showPicker) {
      setAndroidTemp(value);
    }
  }, [showPicker, value]);

  const handleAndroidConfirm = () => {
    onChange(androidTemp);
    setShowPicker(false);
  };

  return (
    <View style={styles.wrap}>
      <PaperText style={styles.label}>Günde kaç kez</PaperText>
      <Pressable onPress={() => setShowPicker(true)} style={styles.field}>
        <PaperText style={styles.fieldLabel}>Sıklık</PaperText>
        <View style={styles.fieldValueRow}>
          <MaterialCommunityIcons name="repeat" size={20} color={colors.primaryStart} />
          <Text style={styles.fieldValue}>{formatTimesPerDayLabel(value)}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color={colors.textSecondary} />
        </View>
      </Pressable>

      <IosNumberPickerModal
        visible={showPicker}
        value={value}
        min={MIN_TIMES_PER_DAY}
        max={MAX_TIMES_PER_DAY}
        title="Günde kaç kez"
        formatLabel={formatTimesPerDayLabel}
        onConfirm={(next) => {
          onChange(next);
          setShowPicker(false);
        }}
        onDismiss={() => setShowPicker(false)}
      />

      {Platform.OS === 'android' ? (
        <Modal
          visible={showPicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowPicker(false)}>
          <Pressable style={styles.androidBackdrop} onPress={() => setShowPicker(false)}>
            <Pressable style={styles.androidSheet} onPress={() => {}}>
              <View style={styles.androidHeader}>
                <Pressable onPress={() => setShowPicker(false)} hitSlop={12}>
                  <PaperText style={styles.androidCancel}>İptal</PaperText>
                </Pressable>
                <PaperText style={styles.androidTitle}>Günde kaç kez</PaperText>
                <Pressable onPress={handleAndroidConfirm} hitSlop={12}>
                  <PaperText style={styles.androidConfirm}>Tamam</PaperText>
                </Pressable>
              </View>
              <Picker selectedValue={androidTemp} onValueChange={setAndroidTemp} style={styles.androidPicker}>
                {options.map((option) => (
                  <Picker.Item
                    key={option}
                    label={formatTimesPerDayLabel(option)}
                    value={option}
                  />
                ))}
              </Picker>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}

function createTimesPerDayPickerStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
    wrap: {
      marginBottom: 0,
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
    fieldLabel: {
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
    androidBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 12, 40, 0.45)',
      justifyContent: 'flex-end',
    },
    androidSheet: {
      backgroundColor: colors.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 24,
    },
    androidHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      paddingHorizontal: 4,
    },
    androidTitle: {
      fontSize: fs(16),
      fontWeight: '600',
      color: colors.textPrimary,
    },
    androidCancel: {
      fontSize: fs(15),
      color: colors.textSecondary,
    },
    androidConfirm: {
      fontSize: fs(15),
      fontWeight: '700',
      color: colors.primaryStart,
    },
    androidPicker: {
      height: sp(200),
    },
  });
}
