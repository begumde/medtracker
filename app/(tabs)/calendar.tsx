import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  addDays,
  addMonths,
  format,
  isSameDay,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientCard } from '@/components/ui/GradientCard';
import { colors, gradients, radii, shadows } from '@/constants/theme';
import { formatDateRange, scheduleMatchesDate } from '@/lib/time';
import { getMedications } from '@/lib/storage/medications';
import type { Medication } from '@/types';

const CARD_GRADIENTS = [gradients.orange, gradients.blue, gradients.pink] as const;

interface ScheduledDose {
  medication: Medication;
  time: string;
  startDate?: string;
  endDate?: string;
}

function getWeekDays(anchor: Date): Date[] {
  const start = startOfWeek(anchor, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

function getDosesForDay(medications: Medication[], date: Date): ScheduledDose[] {
  return medications
    .flatMap((med) =>
      med.schedules
        .filter((s) => scheduleMatchesDate(s, date))
        .map((s) => ({
          medication: med,
          time: s.time,
          startDate: s.startDate,
          endDate: s.endDate,
        }))
    )
    .sort((a, b) => a.time.localeCompare(b.time));
}

function formatTimeLabel(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return m === 0 ? `${hour12}${period}` : `${hour12}:${String(m).padStart(2, '0')}${period}`;
}

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [medications, setMedications] = useState<Medication[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [tempPickerDate, setTempPickerDate] = useState(new Date());

  const openPicker = () => {
    setTempPickerDate(selectedDate);
    setPickerOpen(true);
  };

  const handlePickerChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setPickerOpen(false);
      if (event.type === 'set' && date) {
        setSelectedDate(date);
      }
      return;
    }
    if (date) setTempPickerDate(date);
  };

  const confirmIosPicker = () => {
    setSelectedDate(tempPickerDate);
    setPickerOpen(false);
  };

  const loadMedications = useCallback(async () => {
    const data = await getMedications();
    setMedications(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMedications();
    }, [loadMedications])
  );

  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const doses = useMemo(
    () => getDosesForDay(medications, selectedDate),
    [medications, selectedDate]
  );

  const monthLabel = format(selectedDate, 'MMMM yyyy', { locale: tr });
  const prevMonth = format(subMonths(selectedDate, 1), 'MMM', { locale: tr });
  const nextMonth = format(addMonths(selectedDate, 1), 'MMM', { locale: tr });

  const nowTime = format(new Date(), 'HH:mm');
  const currentTimeIndex = doses.findIndex((d, i) => {
    const next = doses[i + 1];
    return d.time <= nowTime && (!next || next.time > nowTime);
  });

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.monthNav}>
          <Pressable
            onPress={() => setSelectedDate((d) => subMonths(d, 1))}
            hitSlop={12}
            style={styles.monthArrow}>
            <MaterialCommunityIcons name="chevron-left" size={16} color={colors.textDark} />
            <Text style={styles.monthSide}>{prevMonth}</Text>
          </Pressable>
          <Pressable onPress={openPicker} style={styles.monthCenterWrap} hitSlop={8}>
            <Text style={styles.monthCenter}>{monthLabel}</Text>
            <MaterialCommunityIcons name="chevron-down" size={18} color={colors.textDark} />
          </Pressable>
          <Pressable
            onPress={() => setSelectedDate((d) => addMonths(d, 1))}
            hitSlop={12}
            style={styles.monthArrow}>
            <Text style={styles.monthSide}>{nextMonth}</Text>
            <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textDark} />
          </Pressable>
        </View>

        {Platform.OS === 'android' && pickerOpen ? (
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display="calendar"
            onChange={handlePickerChange}
          />
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateRow}>
          {weekDays.map((day) => {
            const selected = isSameDay(day, selectedDate);
            const dayNum = format(day, 'd');
            const dayShort = format(day, 'EEE', { locale: tr });

            return (
              <Pressable key={day.toISOString()} onPress={() => setSelectedDate(day)}>
                {selected ? (
                  <View style={styles.datePillWrap}>
                    <View style={styles.datePillGlow} />
                    <LinearGradient
                      colors={[...gradients.primary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.datePillActive}>
                      <Text style={styles.dateNumActive}>{dayNum}</Text>
                      <Text style={styles.dateDayActive}>{dayShort}</Text>
                    </LinearGradient>
                  </View>
                ) : (
                  <View style={styles.datePill}>
                    <Text style={styles.dateNum}>{dayNum}</Text>
                    <Text style={styles.dateDay}>{dayShort}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.sectionTitle}>Planlanan</Text>

        {doses.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Bu gün için planlı doz yok</Text>
          </View>
        ) : (
          <View style={styles.timeline}>
            {doses.map((dose, index) => {
              const cardColors = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
              const showNowLine = isSameDay(selectedDate, new Date()) && index === currentTimeIndex;

              return (
                <View key={`${dose.medication.id}-${dose.time}`} style={styles.timelineRow}>
                  <View style={styles.timeCol}>
                    <Text style={styles.timeLabel}>{formatTimeLabel(dose.time)}</Text>
                  </View>
                  <View style={styles.lineCol}>
                    {showNowLine ? (
                      <>
                        <View style={styles.nowDot} />
                        <View style={styles.nowLine} />
                      </>
                    ) : (
                      <View style={styles.lineTrack} />
                    )}
                  </View>
                  <GradientCard colors={cardColors} style={styles.eventCard}>
                    <Text style={styles.eventTitle}>{dose.medication.name}</Text>
                    {dose.medication.dose ? (
                      <Text style={styles.eventSub}>{dose.medication.dose}</Text>
                    ) : null}
                    <View style={styles.eventFooter}>
                      <View style={styles.avatarStack}>
                        <View style={[styles.miniAvatar, { backgroundColor: '#FFD29D' }]} />
                        <View
                          style={[
                            styles.miniAvatar,
                            styles.miniAvatarOverlap,
                            { backgroundColor: '#B1EEFF' },
                          ]}
                        />
                      </View>
                      <View style={styles.eventFooterRight}>
                        <Text style={styles.eventTime}>{dose.time}</Text>
                        {dose.startDate && dose.endDate ? (
                          <Text style={styles.eventDateRange}>
                            {formatDateRange(dose.startDate, dose.endDate)}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </GradientCard>
                </View>
              );
            })}
          </View>
        )}
        </ScrollView>

        {Platform.OS === 'ios' ? (
          <Modal
            visible={pickerOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setPickerOpen(false)}>
            <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(false)}>
              <Pressable style={styles.modalSheet} onPress={() => {}}>
                <View style={styles.modalHeader}>
                  <Pressable onPress={() => setPickerOpen(false)} hitSlop={12}>
                    <Text style={styles.modalCancel}>İptal</Text>
                  </Pressable>
                  <Text style={styles.modalTitle}>Tarih seç</Text>
                  <Pressable onPress={confirmIosPicker} hitSlop={12}>
                    <Text style={styles.modalConfirm}>Tamam</Text>
                  </Pressable>
                </View>
                <DateTimePicker
                  value={tempPickerDate}
                  mode="date"
                  display="spinner"
                  locale="tr-TR"
                  onChange={handlePickerChange}
                  style={styles.modalPicker}
                />
                <Button
                  mode="text"
                  onPress={() => {
                    setSelectedDate(new Date());
                    setPickerOpen(false);
                  }}
                  textColor={colors.primaryStart}>
                  Bugüne dön
                </Button>
              </Pressable>
            </Pressable>
          </Modal>
        ) : null}
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.backgroundEnd,
  },
  root: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  monthArrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  monthSide: {
    fontSize: 12,
    color: colors.textDark,
    textTransform: 'capitalize',
  },
  monthCenterWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  monthCenter: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textDark,
    textTransform: 'capitalize',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 12, 40, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalCancel: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  modalConfirm: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryStart,
  },
  modalPicker: {
    height: 200,
  },
  dateRow: {
    gap: 8,
    paddingBottom: 4,
    marginBottom: 16,
  },
  datePillWrap: {
    position: 'relative',
  },
  datePillGlow: {
    position: 'absolute',
    inset: 0,
    borderRadius: radii.datePill,
    backgroundColor: colors.primaryStart,
    opacity: 0.25,
    transform: [{ scale: 1.05 }],
  },
  datePillActive: {
    width: 70,
    height: 120,
    borderRadius: radii.datePill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  datePill: {
    width: 70,
    height: 120,
    borderRadius: radii.datePill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    ...shadows.card,
  },
  dateNum: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textDark,
    lineHeight: 40,
  },
  dateDay: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  dateNumActive: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.white,
    lineHeight: 40,
  },
  dateDayActive: {
    fontSize: 14,
    color: colors.white,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textDark,
    marginBottom: 10,
  },
  empty: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  timeline: {
    gap: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timeCol: {
    width: 44,
    paddingTop: 12,
  },
  timeLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  lineCol: {
    width: 20,
    alignItems: 'center',
    paddingTop: 16,
  },
  nowDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primaryStart,
    marginBottom: 4,
  },
  nowLine: {
    width: 2,
    flex: 1,
    minHeight: 60,
    backgroundColor: colors.primaryStart,
    opacity: 0.4,
  },
  lineTrack: {
    width: 2,
    height: 80,
    backgroundColor: colors.border,
  },
  eventCard: {
    flex: 1,
    marginLeft: 4,
    minHeight: 93,
  },
  eventTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  eventSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    marginBottom: 12,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  eventFooterRight: {
    alignItems: 'flex-end',
  },
  avatarStack: {
    flexDirection: 'row',
  },
  miniAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  miniAvatarOverlap: {
    marginLeft: -8,
  },
  eventTime: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  eventDateRange: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 9,
    marginTop: 2,
    textAlign: 'right',
  },
});
