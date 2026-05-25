import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText } from 'react-native-paper';

import { colors } from '@/constants/theme';
import { getAuthErrorMessage } from '@/lib/auth/errors';
import { signInWithGoogle } from '@/lib/auth/google';

interface GoogleSignInButtonProps {
  disabled?: boolean;
}

export function GoogleSignInButton({ disabled }: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePress = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithGoogle();
      if (!result.ok) {
        setError(getAuthErrorMessage(new Error(result.message)));
        return;
      }
      // Yönlendirme: app/_layout.tsx (oturum + onboarding durumuna göre)
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Button
        mode="outlined"
        icon="google"
        onPress={handlePress}
        loading={loading}
        disabled={disabled || loading}
        textColor={colors.textPrimary}
        style={styles.button}
        contentStyle={styles.buttonContent}>
        Google ile devam et
      </Button>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  button: {
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  buttonContent: {
    paddingVertical: 4,
  },
});
