import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View, Alert } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GradientCard } from '@/components/ui/GradientCard';
import { colors, gradients, radii, shadows } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { useTypography } from '@/hooks/useTypography';
import { getMedications, deleteMedication } from '@/lib/storage/medications';
import { cancelMedicationNotifications } from '@/lib/notifications';
import { formatTodayScheduleSummary, filterMedicationsForDate, scheduleMatchesDate } from '@/lib/time';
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

export default function HomeScreen() {
  const styles = useScaledStyles(createHomeStyles);
  const { isLarge } = useTypography();
  const profile = useOnboardingStore((s) => s.profile);
  const [medications, setMedications] = useState<Medication[]>([]);

  const loadMedications = useCallback(async () => {
    const data = await getMedications();
    setMedications(data);
  }, []);

  const confirmDeleteMedication = useCallback(
    (medication: Medication) => {
      Alert.alert(
        'İlacı sil',
        `"${medication.name}" silinsin mi? Planlı hatırlatmalar da kaldırılır.`,
        [
          { text: 'İptal', style: 'cancel' },
          {
            text: 'Sil',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteMedication(medication.id);
                await cancelMedicationNotifications(medication.id);
                await loadMedications();
              } catch {
                Alert.alert('Hata', 'İlaç silinemedi. Tekrar deneyin.');
              }
            },
          },
        ]
      );
    },
    [loadMedications]
  );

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
  const todayMedications = useMemo(
    () => filterMedicationsForDate(medications, today),
    [medications, today]
  );

  const stats = useMemo(
    () => [
      {
        label: 'Bugünkü dozlar',
        value: todayDoses,
        colors: gradients.orange,
      },
      {
        label: 'İlaç sayısı',
        value: medications.length,
        colors: gradients.green,
      },
    ],
    [medications.length, todayDoses]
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
              {profile?.avatarUrl ? (
                <Image
                  source={{ uri: profile.avatarUrl }}
                  style={styles.avatarImage}
                  contentFit="cover"
                />
              ) : (
                <MaterialCommunityIcons
                  name="account"
                  size={isLarge ? 32 : 28}
                  color={colors.primaryStart}
                />
              )}
            </View>
          </View>
        </View>

        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={styles.greetingSub}>
          {todayDoses > 0
            ? `Bugün ${todayDoses} doz planlandı`
            : 'Bugün için planlı doz yok'}
        </Text>

        {medications.length > 0 ? (
          <GradientCard colors={gradients.primary} style={styles.featuredCard}>
            <View style={styles.featuredMedList}>
              {medications.map((med) => (
                <Text key={med.id} style={styles.featuredTitle}>
                  {med.name}
                </Text>
              ))}
            </View>
          </GradientCard>
        ) : null}

        <Text style={styles.sectionTitle}>Özet</Text>
        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <GradientCard key={stat.label} colors={stat.colors} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </GradientCard>
          ))}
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
            <View style={styles.listSectionHeader}>
              <Text style={[styles.sectionTitle, styles.sectionTitleInRow]}>Bugünkü İlaçlar</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Yeni ilaç ekle"
                onPress={() => router.push('/medication/add')}
                style={styles.addIconButton}>
                <LinearGradient
                  colors={[...gradients.primary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.addIconButtonInner}>
                  <MaterialCommunityIcons name="plus" size={22} color={colors.white} />
                </LinearGradient>
              </Pressable>
            </View>
            <FlatList
              data={todayMedications}
              scrollEnabled={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              ListEmptyComponent={
                <Text style={styles.emptyTodayText}>Bugün planlı ilaç yok</Text>
              }
              renderItem={({ item }) => {
                const { times, dateRange } = formatTodayScheduleSummary(item.schedules);

                return (
                <View style={styles.medCard}>
                  <View style={styles.medCardHeader}>
                    <View style={styles.medCardMain}>
                      <Text style={styles.medName}>{item.name}</Text>
                      {item.dose ? <Text style={styles.medDose}>{item.dose}</Text> : null}
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${item.name} ilacını sil`}
                      hitSlop={8}
                      onPress={() => confirmDeleteMedication(item)}
                      style={styles.deleteButton}>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={20}
                        color={colors.textMuted}
                      />
                    </Pressable>
                  </View>
                  <Text style={styles.medSchedule}>{times}</Text>
                  {dateRange ? <Text style={styles.medDateRange}>{dateRange}</Text> : null}
                </View>
                );
              }}
            />
          </View>
        )}
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

function createHomeStyles({ fs, sp }: TypographyHelpers) {
  const avatarSize = sp(48);
  const addIconSize = sp(44);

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayName: {
    fontSize: fs(14),
    color: colors.textMuted,
    opacity: 0.7,
    textTransform: 'capitalize',
  },
  dateLabel: {
    fontSize: fs(24),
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
    width: avatarSize,
    height: avatarSize,
    borderRadius: avatarSize / 2,
    backgroundColor: '#EDE9FF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: avatarSize,
    height: avatarSize,
  },
  greeting: {
    fontSize: fs(28),
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  greetingSub: {
    fontSize: fs(14),
    color: colors.textSecondary,
    marginBottom: sp(24),
  },
  featuredCard: {
    marginBottom: sp(28),
  },
  featuredMedList: {
    gap: 6,
  },
  featuredTitle: {
    color: colors.white,
    fontSize: fs(16),
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: fs(24),
    fontWeight: '700',
    color: colors.textDark,
    marginTop: sp(4),
    marginBottom: sp(14),
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
    marginBottom: sp(28),
  },
  statCard: {
    flex: 1,
    minHeight: sp(110),
    justifyContent: 'flex-end',
  },
  statValue: {
    color: colors.white,
    fontSize: fs(36),
    fontWeight: '700',
    lineHeight: fs(40),
  },
  statLabel: {
    color: colors.white,
    fontSize: fs(13),
    marginTop: 4,
    lineHeight: fs(18),
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: fs(18),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: fs(14),
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: fs(22),
  },
  addButton: {
    borderRadius: radii.button,
    overflow: 'hidden',
  },
  addButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: sp(24),
    paddingVertical: sp(14),
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: fs(16),
  },
  listSection: {
    marginTop: sp(4),
    marginBottom: sp(16),
  },
  listSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: sp(14),
  },
  sectionTitleInRow: {
    marginBottom: 0,
    flex: 1,
  },
  addIconButton: {
    borderRadius: addIconSize / 2,
    overflow: 'hidden',
  },
  addIconButtonInner: {
    width: addIconSize,
    height: addIconSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: 12,
  },
  medCard: {
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: sp(16),
    ...shadows.card,
  },
  medCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  medCardMain: {
    flex: 1,
  },
  deleteButton: {
    padding: sp(4),
  },
  medName: {
    fontSize: fs(16),
    fontWeight: '600',
    color: colors.textPrimary,
  },
  medDose: {
    fontSize: fs(14),
    color: colors.textSecondary,
    marginTop: 4,
  },
  medSchedule: {
    fontSize: fs(12),
    color: colors.textMuted,
    marginTop: 8,
  },
  medDateRange: {
    fontSize: fs(12),
    color: colors.textMuted,
    marginTop: 4,
  },
  emptyTodayText: {
    fontSize: fs(14),
    color: colors.textSecondary,
    textAlign: 'center',
    paddingVertical: sp(16),
  },
});
}
