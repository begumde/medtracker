import { IosDateTimePickerModal } from '@/components/ui/IosDateTimePickerModal';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  isValid,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientCard } from '@/components/ui/GradientCard';
import { colors, gradients, radii, shadows } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { useTypography } from '@/hooks/useTypography';
import { getMedications } from '@/lib/storage/medications';
import { formatDateRange, formatTimeDisplay, scheduleMatchesDate } from '@/lib/time';
import type { Medication } from '@/types';

const CARD_GRADIENTS = [gradients.orange, gradients.blue, gradients.pink] as const;

interface ScheduledDose {
  medication: Medication;
  time: string;
  startDate?: string;
  endDate?: string;
}

interface DoseTimeGroup {
  time: string;
  doses: ScheduledDose[];
}

const DATE_PILL_GAP = 8;

function groupCardsHeight(count: number, cardHeight: number, gap: number): number {
  if (count <= 0) return cardHeight;
  return count * cardHeight + (count - 1) * gap;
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

function groupDosesByTime(doses: ScheduledDose[]): DoseTimeGroup[] {
  const groups: DoseTimeGroup[] = [];
  for (const dose of doses) {
    const last = groups[groups.length - 1];
    if (last && last.time === dose.time) {
      last.doses.push(dose);
    } else {
      groups.push({ time: dose.time, doses: [dose] });
    }
  }
  return groups;
}

export default function CalendarScreen() {
  const styles = useScaledStyles(createCalendarStyles);
  const { sp } = useTypography();
  const datePillWidth = sp(70);
  const eventCardHeight = sp(108);
  const eventCardGap = sp(8);
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState(today);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const dateScrollRef = useRef<ScrollView>(null);

  const loadMedications = useCallback(async () => {
    const data = await getMedications();
    setMedications(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMedications();
    }, [loadMedications])
  );

  const monthDays = useMemo(() => {
    const start = startOfMonth(viewMonth);
    if (!isValid(start)) return [];
    return eachDayOfInterval({ start, end: endOfMonth(start) });
  }, [viewMonth]);

  const doses = useMemo(() => {
    if (!isValid(selectedDate)) return [];
    return getDosesForDay(medications, selectedDate);
  }, [medications, selectedDate]);

  const doseGroups = useMemo(() => groupDosesByTime(doses), [doses]);

  const monthLabel = format(viewMonth, 'MMMM yyyy', { locale: tr });
  const prevMonth = format(subMonths(viewMonth, 1), 'MMM', { locale: tr });
  const nextMonth = format(addMonths(viewMonth, 1), 'MMM', { locale: tr });

  const goToMonth = useCallback((targetMonth: Date) => {
    const month = startOfMonth(targetMonth);
    if (!isValid(month)) return;
    setViewMonth(month);
    setSelectedDate(month);
  }, []);

  const selectDate = useCallback(
    (date: Date) => {
      if (!isValid(date)) return;
      setSelectedDate(date);
      if (!isSameMonth(date, viewMonth)) {
        setViewMonth(startOfMonth(date));
      }
    },
    [viewMonth]
  );

  useEffect(() => {
    const index = monthDays.findIndex((day) => isSameDay(day, selectedDate));
    if (index < 0 || !dateScrollRef.current) return;

    dateScrollRef.current.scrollTo({
      x: index * (datePillWidth + DATE_PILL_GAP),
      animated: true,
    });
  }, [monthDays, selectedDate, datePillWidth]);

  const openPicker = () => {
    setPickerOpen(true);
  };

  const handlePickerChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setPickerOpen(false);
      if (event.type === 'set' && date) {
        selectDate(date);
      }
    }
  };

  const nowTime = format(new Date(), 'HH:mm');
  const currentTimeIndex = doseGroups.findIndex((group, index) => {
    const next = doseGroups[index + 1];
    return group.time <= nowTime && (!next || next.time > nowTime);
  });

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.monthNav}>
          <Pressable
            onPress={() => goToMonth(subMonths(viewMonth, 1))}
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
            onPress={() => goToMonth(addMonths(viewMonth, 1))}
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
          ref={dateScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dateRow}>
          {monthDays.map((day) => {
            const selected = isSameDay(day, selectedDate);
            const dayNum = format(day, 'd');
            const dayShort = format(day, 'EEE', { locale: tr });

            return (
              <Pressable key={day.toISOString()} onPress={() => selectDate(day)}>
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
            {doseGroups.map((group, groupIndex) => {
              const blockHeight = groupCardsHeight(group.doses.length, eventCardHeight, eventCardGap);
              const showNowLine =
                isSameDay(selectedDate, new Date()) && groupIndex === currentTimeIndex;
              const sameDateRange = group.doses.every(
                (d) =>
                  d.startDate === group.doses[0].startDate &&
                  d.endDate === group.doses[0].endDate
              );
              let cardColorOffset = 0;
              for (let i = 0; i < groupIndex; i++) {
                cardColorOffset += doseGroups[i].doses.length;
              }

              return (
                <View key={group.time} style={styles.timelineRow}>
                  <View style={styles.timeCol}>
                    <Text style={styles.timeLabel}>{formatTimeDisplay(group.time)}</Text>
                  </View>
                  <View style={[styles.lineCol, { minHeight: blockHeight }]}>
                    {showNowLine ? (
                      <>
                        <View style={styles.nowDot} />
                        <View style={[styles.nowLine, { minHeight: blockHeight - 14 }]} />
                      </>
                    ) : (
                      <View style={[styles.lineTrack, { height: blockHeight }]} />
                    )}
                  </View>
                  <View style={styles.cardsCol}>
                    {group.doses.map((dose, doseIndex) => {
                      const cardColors =
                        CARD_GRADIENTS[(cardColorOffset + doseIndex) % CARD_GRADIENTS.length];
                      const showDateRange =
                        dose.startDate &&
                        dose.endDate &&
                        (group.doses.length === 1 ||
                          (sameDateRange && doseIndex === group.doses.length - 1) ||
                          !sameDateRange);

                      return (
                        <GradientCard
                          key={`${dose.medication.id}-${dose.time}`}
                          colors={cardColors}
                          fill
                          style={styles.eventCard}>
                          <View style={styles.eventCardInner}>
                            <View>
                              <Text style={styles.eventTitle}>{dose.medication.name}</Text>
                              <View style={styles.eventSubRow}>
                                {dose.medication.dose ? (
                                  <Text style={styles.eventSub}>{dose.medication.dose}</Text>
                                ) : null}
                              </View>
                            </View>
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
                              {showDateRange ? (
                                <View style={styles.eventFooterRight}>
                                  <Text style={styles.eventDateRange}>
                                    {formatDateRange(dose.startDate!, dose.endDate!)}
                                  </Text>
                                </View>
                              ) : (
                                <View style={styles.eventFooterRight} />
                              )}
                            </View>
                          </View>
                        </GradientCard>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        )}
        </ScrollView>

        {Platform.OS === 'ios' ? (
          <IosDateTimePickerModal
            visible={pickerOpen}
            mode="date"
            value={selectedDate}
            title="Tarih seç"
            onConfirm={(date) => {
              selectDate(date);
              setPickerOpen(false);
            }}
            onDismiss={() => setPickerOpen(false)}
            footer={
              <Button
                mode="text"
                onPress={() => {
                  const now = new Date();
                  setViewMonth(startOfMonth(now));
                  setSelectedDate(now);
                  setPickerOpen(false);
                }}
                textColor={colors.primaryStart}>
                Bugüne dön
              </Button>
            }
          />
        ) : null}
      </LinearGradient>
    </SafeAreaView>
  );
}

function createCalendarStyles({ fs, sp }: TypographyHelpers) {
  const datePillWidth = sp(70);
  const datePillHeight = sp(120);

  return StyleSheet.create({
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
    fontSize: fs(12),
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
    fontSize: fs(22),
    fontWeight: '700',
    color: colors.textDark,
    textTransform: 'capitalize',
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
    width: datePillWidth,
    height: datePillHeight,
    borderRadius: radii.datePill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sp(16),
  },
  datePill: {
    width: datePillWidth,
    height: datePillHeight,
    borderRadius: radii.datePill,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: sp(16),
    ...shadows.card,
  },
  dateNum: {
    fontSize: fs(36),
    fontWeight: '700',
    color: colors.textDark,
    lineHeight: fs(40),
  },
  dateDay: {
    fontSize: fs(14),
    color: colors.textSecondary,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  dateNumActive: {
    fontSize: fs(36),
    fontWeight: '700',
    color: colors.white,
    lineHeight: fs(40),
  },
  dateDayActive: {
    fontSize: fs(14),
    color: colors.white,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    fontSize: fs(24),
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
    fontSize: fs(14),
  },
  timeline: {
    gap: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timeCol: {
    width: sp(48),
    paddingTop: 12,
  },
  timeLabel: {
    fontSize: fs(12),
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
    minHeight: sp(60),
    backgroundColor: colors.primaryStart,
    opacity: 0.4,
  },
  lineTrack: {
    width: 2,
    backgroundColor: colors.border,
  },
  cardsCol: {
    flex: 1,
    marginLeft: 4,
    gap: sp(8),
  },
  eventCard: {
    height: sp(108),
  },
  eventCardInner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  eventSubRow: {
    minHeight: sp(22),
    marginBottom: 0,
  },
  eventTitle: {
    color: colors.white,
    fontSize: fs(16),
    fontWeight: '700',
    marginBottom: 4,
  },
  eventSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: fs(10),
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
    width: sp(24),
    height: sp(24),
    borderRadius: sp(12),
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  miniAvatarOverlap: {
    marginLeft: -8,
  },
  eventDateRange: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: fs(9),
    marginTop: 2,
    textAlign: 'right',
  },
});
}
