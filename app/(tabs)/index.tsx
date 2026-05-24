import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { router, useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientCard } from '@/components/ui/GradientCard';
import { colors, gradients, radii, shadows } from '@/constants/theme';
import { scheduleMatchesDate, formatDateRange } from '@/lib/time';
import { getMedications } from '@/lib/storage/medications';
import { useOnboardingStore } from '@/store/onboardingStore';
import type { Medication } from '@/types';

function countTodayDoses(medications: Medication[]): number {
  const today = new Date();
  return medications.reduce((sum, med) => {
    return (
      sum +
      med.schedules.filter((s) => scheduleMatchesDate(s, today)).length
    );
  }, 0);
}

function getNextMedication(medications: Medication[]): Medication | null {
  const today = new Date();
  const now = format(new Date(), 'HH:mm');

  const withTodaySchedules = medications
    .flatMap((med) =>
      med.schedules
        .filter((s) => scheduleMatchesDate(s, today))
        .map((s) => ({ med, time: s.time }))
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  const upcoming = withTodaySchedules.find((item) => item.time >= now);
  return upcoming?.med ?? withTodaySchedules[0]?.med ?? medications[0] ?? null;
}

export default function HomeScreen() {
  const profile = useOnboardingStore((s) => s.profile);
  const [medications, setMedications] = useState<Medication[]>([]);

  const loadMedications = useCallback(async () => {
    const data = await getMedications();
    setMedications(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMedications();
    }, [loadMedications])
  );

  const today = new Date();
  const dayName = format(today, 'EEEE', { locale: tr });
  const dateLabel = format(today, 'd MMMM', { locale: tr });
  const greeting = profile?.displayName ? `Merhaba, ${profile.displayName}` : 'Merhaba';
  const todayDoses = countTodayDoses(medications);
  const nextMed = getNextMedication(medications);

  const stats = useMemo(
    () => [
      {
        label: 'Toplam',
        value: medications.length,
        colors: gradients.green,
      },
      {
        label: 'Bugün',
        value: todayDoses,
        colors: gradients.orange,
      },
      {
        label: 'Aktif',
        value: medications.filter((m) => m.schedules.some((s) => s.enabled)).length,
        colors: gradients.pink,
      },
      {
        label: 'Planlı',
        value: medications.reduce((sum, m) => sum + m.schedules.filter((s) => s.enabled).length, 0),
        colors: gradients.blue,
      },
    ],
    [medications, todayDoses]
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.dayName}>{dayName}</Text>
            <Text style={styles.dateLabel}>{dateLabel}</Text>
          </View>
          <View style={styles.headerActions}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="account" size={28} color={colors.primaryStart} />
            </View>
          </View>
        </View>

        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.greetingSub}>
          {todayDoses > 0
            ? `Bugün ${todayDoses} doz planlandı`
            : 'Bugün için planlı doz yok'}
        </Text>

        {nextMed ? (
          <GradientCard colors={gradients.primary} style={styles.featuredCard}>
            <Text style={styles.featuredTitle}>{nextMed.name}</Text>
            {nextMed.dose ? (
              <Text style={styles.featuredSub}>{nextMed.dose}</Text>
            ) : null}
            <View style={styles.featuredFooter}>
              <View style={styles.avatarStack}>
                <View style={[styles.miniAvatar, { backgroundColor: '#FFD29D' }]} />
                <View style={[styles.miniAvatar, styles.miniAvatarOverlap, { backgroundColor: '#B1EEFF' }]} />
              </View>
              <Text style={styles.featuredNow}>Şimdi</Text>
            </View>
          </GradientCard>
        ) : null}

        <Text style={styles.sectionTitle}>Aylık Özet</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            {stats.slice(0, 2).map((stat) => (
              <GradientCard
                key={stat.label}
                colors={stat.colors}
                style={styles.statCard}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </GradientCard>
            ))}
          </View>
          <View style={styles.statsRow}>
            {stats.slice(2, 4).map((stat) => (
              <GradientCard
                key={stat.label}
                colors={stat.colors}
                style={styles.statCard}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </GradientCard>
            ))}
          </View>
        </View>

        {medications.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Henüz ilaç eklenmedi</Text>
            <Text style={styles.emptyText}>
              İlaç ekleyerek hatırlatmalarınızı başlatabilirsiniz.
            </Text>
            <Pressable
              style={styles.addButton}
              onPress={() => router.push('/medication/add')}>
              <LinearGradient
                colors={[...gradients.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.addButtonInner}>
                <MaterialCommunityIcons name="plus" size={20} color={colors.white} />
                <Text style={styles.addButtonText}>İlk ilacını ekle</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : (
          <View style={styles.listSection}>
            <Text style={styles.sectionTitle}>Bugünkü İlaçlar</Text>
            <FlatList
              data={medications}
              scrollEnabled={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => (
                <View style={styles.medCard}>
                  <Text style={styles.medName}>{item.name}</Text>
                  {item.dose ? <Text style={styles.medDose}>{item.dose}</Text> : null}
                  <Text style={styles.medSchedule}>
                    {item.schedules
                      .filter((s) => scheduleMatchesDate(s, new Date()))
                      .map(
                        (s) =>
                          `${s.time}${s.startDate && s.endDate ? ` · ${formatDateRange(s.startDate, s.endDate)}` : ''}`
                      )
                      .join(' · ')}
                  </Text>
                </View>
              )}
            />
          </View>
        )}
        </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayName: {
    fontSize: 14,
    color: colors.textMuted,
    opacity: 0.7,
    textTransform: 'capitalize',
  },
  dateLabel: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textDark,
    letterSpacing: 0.5,
    textTransform: 'capitalize',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EDE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  greetingSub: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  featuredCard: {
    marginBottom: 20,
  },
  featuredTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  featuredSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginBottom: 16,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  featuredNow: {
    color: colors.white,
    fontSize: 10,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textDark,
    marginBottom: 10,
  },
  statsGrid: {
    gap: 8,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  statCard: {
    flex: 1,
    minHeight: 110,
    justifyContent: 'flex-end',
  },
  statValue: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '700',
    lineHeight: 40,
  },
  statLabel: {
    color: colors.white,
    fontSize: 14,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  addButton: {
    borderRadius: radii.button,
    overflow: 'hidden',
  },
  addButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  listSection: {
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  medCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: 16,
    ...shadows.card,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  medDose: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  medSchedule: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
  },
});
