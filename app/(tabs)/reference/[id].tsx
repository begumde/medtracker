import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import * as WebBrowser from 'expo-web-browser';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { colors, radii, shadows } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { getDrugReferenceById } from '@/lib/supabase/drug-reference';
import type { DrugReference } from '@/types';

function formatApprovalDate(value?: string): string | null {
  if (!value) return null;
  try {
    return format(parseISO(value), 'd MMMM yyyy', { locale: tr });
  } catch {
    return value;
  }
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <View style={detailRowStyles.row}>
      <Text style={detailRowStyles.label}>{label}</Text>
      <Text style={detailRowStyles.value}>{value}</Text>
    </View>
  );
}

const detailRowStyles = StyleSheet.create({
  row: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
  },
});

export default function ReferenceDetailScreen() {
  const styles = useScaledStyles(createReferenceDetailStyles);
  const { id } = useLocalSearchParams<{ id: string }>();
  const [drug, setDrug] = useState<DrugReference | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDrug = useCallback(async () => {
    if (!id || typeof id !== 'string') {
      setError('Geçersiz kayıt.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getDrugReferenceById(id);
      if (!data) {
        setError('İlaç kaydı bulunamadı.');
        setDrug(null);
      } else {
        setDrug(data);
      }
    } catch {
      setError('Detay yüklenemedi. Tekrar deneyin.');
      setDrug(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDrug();
  }, [loadDrug]);

  const openDocument = async (url?: string) => {
    if (!url) return;
    await WebBrowser.openBrowserAsync(url);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.primaryStart} />
      </View>
    );
  }

  if (error || !drug) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? 'Kayıt bulunamadı.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons
            name="file-document-outline"
            size={28}
            color={colors.primaryStart}
          />
          <Text style={styles.drugName}>{drug.drugName}</Text>
        </View>

        <DetailRow label="Etkin madde" value={drug.activeIngredient} />
        <DetailRow label="Firma" value={drug.companyName} />
        <DetailRow label="KÜB onay tarihi" value={formatApprovalDate(drug.kubApprovedAt)} />
        <DetailRow label="KT onay tarihi" value={formatApprovalDate(drug.ktApprovedAt)} />
      </View>

      <View style={styles.actions}>
        {drug.kubDocumentUrl ? (
          <Button
            mode="contained"
            icon="file-pdf-box"
            onPress={() => openDocument(drug.kubDocumentUrl)}
            buttonColor={colors.primaryStart}
            style={styles.button}>
            KÜB'ü görüntüle
          </Button>
        ) : null}
        {drug.ktDocumentUrl ? (
          <Button
            mode="outlined"
            icon="file-document-outline"
            onPress={() => openDocument(drug.ktDocumentUrl)}
            textColor={colors.primaryStart}
            style={styles.button}>
            KT'yi görüntüle
          </Button>
        ) : null}
      </View>

      <Text style={styles.disclaimer}>
        Bilgilendirme amaçlıdır; ilaç kullanımı için hekiminize danışın.
      </Text>
    </ScrollView>
  );
}

function createReferenceDetailStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: colors.backgroundEnd,
    },
    content: {
      padding: sp(20),
      paddingBottom: sp(40),
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.backgroundEnd,
      padding: sp(24),
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: radii.card,
      padding: sp(18),
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.card,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: sp(12),
      marginBottom: sp(18),
    },
    drugName: {
      flex: 1,
      fontSize: fs(18),
      fontWeight: '700',
      color: colors.textPrimary,
      lineHeight: fs(26),
    },
    actions: {
      marginTop: sp(20),
      gap: sp(10),
    },
    button: {
      borderRadius: radii.button,
    },
    disclaimer: {
      marginTop: sp(24),
      fontSize: fs(12),
      lineHeight: fs(18),
      color: colors.textSecondary,
      textAlign: 'center',
    },
    errorText: {
      color: colors.textSecondary,
      textAlign: 'center',
      lineHeight: fs(22),
    },
  });
}
