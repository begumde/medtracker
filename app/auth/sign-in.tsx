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
import { supabase } from '@/lib/supabase/client';
import { useOnboardingStore } from '@/store/onboardingStore';

export default function SignInScreen() {
  const completed = useOnboardingStore((s) => s.completed);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignIn = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('E-posta ve şifre gerekli.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (signInError) throw signInError;

      router.replace(completed ? '/(tabs)' : '/onboarding/welcome');
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreen title="Giriş yap" subtitle="Hesabınıza e-posta ve şifrenizle giriş yapın" icon="login">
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
          autoComplete="password"
          style={styles.input}
          outlineColor={colors.border}
          activeOutlineColor={colors.primaryStart}
        />
        {error ? <HelperText type="error">{error}</HelperText> : null}
      </View>

      <GradientButton label="Giriş yap" onPress={handleSignIn} disabled={loading} />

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
