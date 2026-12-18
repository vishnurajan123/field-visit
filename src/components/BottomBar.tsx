import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

/** True while the on-screen keyboard is open. */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}

/**
 * Fixed bar at the bottom of a screen that holds its main button, clear of the gesture area.
 * With the keyboard open the gesture area is covered, so that gap is dropped to leave more room for the form.
 */
export function BottomBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();
  const bottom = keyboardOpen ? space.md : Math.max(insets.bottom, space.lg) + space.sm;
  return <View style={[styles.bar, { paddingBottom: bottom }]}>{children}</View>;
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
