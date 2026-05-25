import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';

import { AuthDivider } from '@/components/auth/AuthDivider';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { GradientButton } from '@/components/ui/GradientButton';
import { colors } from '@/constants/theme';
import { getAuthErrorMessage } from '@/lib/auth/errors';
import { getAuthRedirectUrl } from '@/lib/auth/redirect';
import { isEmailAlreadyRegistered } from '@/lib/auth/sign-up';
import { supabase } from '@/lib/supabase/client';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function SignUpScreen() {
  const completed = useOnboardingStore((s) => s.completed);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSignUp = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('E-posta ve şifre gerekli.');
      return;
    }
    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalı.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Şifreler eşleşmiyor.');
      return;
    }

    setLoading(true);
    setError('');
    setInfo('');
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl(),
        },
      });
      if (signUpError) throw signUpError;

      if (isEmailAlreadyRegistered(data)) {
        setError('Bu e-posta adresi zaten kayıtlı. Giriş yapın.');
        return;
      }

      if (!data.session) {
        setInfo(
          'Kayıt başarılı. E-postanızdaki doğrulama bağlantısına tıklayın; uygulama açılacak ve oturumunuz oluşacak.'
        );
        return;
      }

      router.replace(completed ? '/(tabs)' : '/onboarding/welcome');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen
      title="Hesap oluştur"
      subtitle="Verilerinizi cihazlar arasında senkronize etmek için kayıt olun"
      icon="account-plus">
      <View style={styles.form}>
        <TextInput
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          style={styles.input}
          outlineColor={colors.border}
          activeOutlineColor={colors.primaryStart}
        />
        <TextInput
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          mode="outlined"
          secureTextEntry
          autoComplete="new-password"
          style={styles.input}
          outlineColor={colors.border}
          activeOutlineColor={colors.primaryStart}
        />
        <TextInput
          label="Şifre (tekrar)"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          mode="outlined"
          secureTextEntry
          autoComplete="new-password"
          style={styles.input}
          outlineColor={colors.border}
          activeOutlineColor={colors.primaryStart}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
        {info ? <HelperText type="info">{info}</HelperText> : null}
      </View>

      <GradientButton label="Kayıt ol" onPress={handleSignUp} disabled={loading} />

      <AuthDivider />
      <GoogleSignInButton disabled={loading} />

      <Button mode="text" onPress={() => router.back()} style={styles.back} textColor={colors.textSecondary}>
        Geri
      </Button>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 8,
    backgroundColor: colors.white,
  },
  back: {
    marginTop: 12,
  },
});
