import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { AuthDivider } from '@/components/auth/AuthDivider';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { GradientButton } from '@/components/ui/GradientButton';
import { colors } from '@/constants/theme';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export default function AuthIndexScreen() {
  return (
    <AuthScreen
      title="MedTrack"
      subtitle="Devam etmek için giriş yapın veya hesap oluşturun.">
      {!isSupabaseConfigured ? (
        <Text style={styles.configWarning}>
          Supabase yapılandırılmamış. .env dosyasına EXPO_PUBLIC_SUPABASE_URL ve
          EXPO_PUBLIC_SUPABASE_ANON_KEY ekleyin.
        </Text>
      ) : null}

      <GoogleSignInButton disabled={!isSupabaseConfigured} />

      <AuthDivider />

      <View style={styles.actions}>
        <GradientButton
          label="Giriş yap"
          onPress={() => router.push('/auth/sign-in')}
          disabled={!isSupabaseConfigured}
        />
        <Button
          mode="outlined"
          onPress={() => router.push('/auth/sign-up')}
          disabled={!isSupabaseConfigured}
          textColor={colors.primaryStart}
          style={styles.outlined}>
          Hesap oluştur
        </Button>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: 12,
    marginBottom: 8,
  },
  outlined: {
    borderColor: colors.primaryStart,
    borderRadius: 15,
    paddingVertical: 4,
  },
  configWarning: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
});
