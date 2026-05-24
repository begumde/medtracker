import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, gradients, radii, shadows } from '@/constants/theme';

type TabIcon = keyof typeof MaterialCommunityIcons.glyphMap;

const TAB_CONFIG: Record<string, { label: string; icon: TabIcon; iconActive: TabIcon }> = {
  index: { label: 'Bugün', icon: 'home-outline', iconActive: 'home' },
  calendar: { label: 'Takvim', icon: 'calendar-outline', iconActive: 'calendar' },
  settings: { label: 'Ayarlar', icon: 'account-outline', iconActive: 'account' },
};

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={[styles.bar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 }]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const config = TAB_CONFIG[route.name];
          if (!config) return null;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={styles.tab}>
              {isFocused ? (
                <View style={styles.activeIndicator}>
                  <LinearGradient
                    colors={[...gradients.primary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.activeWave}
                  />
                </View>
              ) : null}
              <MaterialCommunityIcons
                name={isFocused ? config.iconActive : config.icon}
                size={24}
                color={isFocused ? colors.primaryStart : colors.tabInactive}
              />
              <Text style={[styles.label, isFocused && styles.labelActive]}>{config.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.tabBar,
    borderTopRightRadius: radii.tabBar,
    ...shadows.tabBar,
  },
  bar: {
    flexDirection: 'row',
    paddingTop: 18,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 2,
    paddingBottom: 10,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 48,
    height: 3,
    borderRadius: 99,
    overflow: 'hidden',
  },
  activeWave: {
    flex: 1,
    borderRadius: 99,
  },
  label: {
    fontSize: 11,
    marginTop: 2,
    color: colors.tabInactive,
  },
  labelActive: {
    color: colors.primaryStart,
    fontWeight: '600',
  },
});
