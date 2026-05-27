import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, gradients, radii, shadows } from '@/constants/theme';
import { useScaledStyles } from '@/hooks/useScaledStyles';
import type { TypographyHelpers } from '@/hooks/useTypography';
import { searchDrugReference } from '@/lib/supabase/drug-reference';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import type { DrugReference } from '@/types';

const SEARCH_DEBOUNCE_MS = 300;

export default function ReferenceSearchScreen() {
  const styles = useScaledStyles(createReferenceSearchStyles);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DrugReference[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      setSearched(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      try {
        const data = await searchDrugReference(trimmed);
        setResults(data);
        setSearched(true);
      } catch {
        setResults([]);
        setError('Arama yapılamadı. İnternet bağlantınızı kontrol edin.');
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  const renderItem = ({ item }: { item: DrugReference }) => (
    <Pressable
      onPress={() => router.push(`/reference/${item.id}`)}
      style={({ pressed }) => [styles.resultCard, pressed && styles.resultCardPressed]}>
      <View style={styles.resultIconWrap}>
        <MaterialCommunityIcons
          name="file-document-outline"
          size={22}
          color={colors.primaryStart}
        />
      </View>
      <View style={styles.resultBody}>
        <Text style={styles.resultTitle}>{item.drugName}</Text>
        {item.activeIngredient ? (
          <Text style={styles.resultMeta} numberOfLines={1}>
            {item.activeIngredient}
          </Text>
        ) : null}
        {item.companyName ? (
          <Text style={styles.resultCompany} numberOfLines={1}>
            {item.companyName}
          </Text>
        ) : null}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textSecondary} />
    </Pressable>
  );

  const listEmpty = () => {
    if (!isSupabaseConfigured) {
      return (
        <Text style={styles.emptyText}>
          Supabase yapılandırması eksik. Rehber kullanılamıyor.
        </Text>
      );
    }
    if (query.trim().length < 2) {
      return (
        <Text style={styles.emptyText}>
          Aramak için en az 2 karakter yazın.
        </Text>
      );
    }
    if (loading) return null;
    if (error) return <Text style={styles.errorText}>{error}</Text>;
    if (searched && results.length === 0) {
      return <Text style={styles.emptyText}>Sonuç bulunamadı.</Text>;
    }
    return null;
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <LinearGradient colors={[...gradients.background]} style={styles.root}>
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.pageTitle}>
            İlaç Rehberi
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            TİTCK resmi KÜB/KT bilgileri. Takip ettiğiniz ilaçlar burada görünmez.
          </Text>
        </View>

        <TextInput
          mode="outlined"
          label="İlaç veya etkin madde ara"
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
          outlineColor={colors.border}
          activeOutlineColor={colors.primaryStart}
          left={<TextInput.Icon icon="magnify" />}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {loading ? (
          <ActivityIndicator style={styles.loader} color={colors.primaryStart} />
        ) : null}

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={listEmpty}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      </LinearGradient>
    </SafeAreaView>
  );
}

function createReferenceSearchStyles({ fs, sp }: TypographyHelpers) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.backgroundEnd,
    },
    root: {
      flex: 1,
      paddingHorizontal: sp(20),
    },
    header: {
      paddingTop: sp(8),
      marginBottom: sp(16),
    },
    pageTitle: {
      color: colors.textPrimary,
      fontWeight: '700',
      marginBottom: sp(8),
    },
    subtitle: {
      color: colors.textSecondary,
      lineHeight: fs(22),
    },
    searchInput: {
      marginBottom: sp(12),
      backgroundColor: colors.white,
    },
    loader: {
      marginVertical: sp(16),
    },
    listContent: {
      paddingBottom: sp(24),
      flexGrow: 1,
    },
    resultCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      borderRadius: radii.card,
      padding: sp(14),
      marginBottom: sp(10),
      borderWidth: 1,
      borderColor: colors.border,
      ...shadows.card,
    },
    resultCardPressed: {
      opacity: 0.92,
    },
    resultIconWrap: {
      width: sp(40),
      height: sp(40),
      borderRadius: radii.card,
      backgroundColor: colors.backgroundEnd,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: sp(12),
    },
    resultBody: {
      flex: 1,
      minWidth: 0,
    },
    resultTitle: {
      fontSize: fs(15),
      fontWeight: '600',
      color: colors.textPrimary,
      marginBottom: sp(2),
    },
    resultMeta: {
      fontSize: fs(13),
      color: colors.textSecondary,
    },
    resultCompany: {
      fontSize: fs(12),
      color: colors.textMuted,
      marginTop: sp(2),
    },
    emptyText: {
      textAlign: 'center',
      color: colors.textSecondary,
      marginTop: sp(32),
      lineHeight: fs(22),
      paddingHorizontal: sp(16),
    },
    errorText: {
      textAlign: 'center',
      color: '#DC2626',
      marginTop: sp(32),
      paddingHorizontal: sp(16),
    },
  });
}
