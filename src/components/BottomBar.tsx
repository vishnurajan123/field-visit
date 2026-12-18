import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

/** Fixed bar at the bottom of a screen that holds its main button, clear of the gesture area. */
export function BottomBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.lg) + space.sm }]}>{children}</View>;
}

const styles = StyleSheet.create({
  bar: {
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
