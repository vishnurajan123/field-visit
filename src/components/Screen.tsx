import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface Props {
  children: ReactNode;
  /** Pad below the status bar. Off for screens whose coloured header runs up behind it. */
  padTop?: boolean;
}

/** Page background. Bottom insets are handled by BottomBar. */
export function Screen({ children, padTop = true }: Props) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.root, padTop && { paddingTop: insets.top }]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
});
