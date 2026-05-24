import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { colors, gradients, radii, shadows } from '@/constants/theme';

interface GradientButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function GradientButton({ label, onPress, disabled }: GradientButtonProps) {
  return (
    <View style={styles.wrapper}>
      <View style={[styles.glow, disabled && styles.disabledGlow]} />
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [styles.pressable, pressed && !disabled && styles.pressed]}>
        <LinearGradient
          colors={[...gradients.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.button, disabled && styles.disabledButton]}>
          <Text style={styles.label}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  glow: {
    position: 'absolute',
    left: '8%',
    right: '8%',
    bottom: -6,
    height: 24,
    borderRadius: radii.button,
    backgroundColor: colors.primaryEnd,
    opacity: 0.35,
    ...shadows.button,
  },
  disabledGlow: {
    opacity: 0.12,
  },
  pressable: {
    borderRadius: radii.button,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  button: {
    borderRadius: radii.button,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.55,
  },
  label: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
