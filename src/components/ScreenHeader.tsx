import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, space } from '../theme';

interface Props {
  title: string;
  onBack: () => void;
  /** What going back does, for screen readers. */
  backLabel?: string;
}

// Each platform's own back glyph: Android users expect the arrow, iOS users the chevron.
const BACK_ICON = Platform.OS === 'ios' ? 'chevron-back' : 'arrow-back';
const BAR_HEIGHT = 56;
const BUTTON = 40;

/**
 * Slim purple bar for screens pushed on top of Today: back button and title, nothing else,
 * so the form below keeps the room (it matters most with the keyboard open).
 * Draws behind the status bar, so pair it with a light StatusBar.
 */
export function ScreenHeader({ title, onBack, backLabel = 'Go back' }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={8} // 40 visible + 8 each side = 56 tap target
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Ionicons name={BACK_ICON} size={22} color={colors.onBrand} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.brand },
  bar: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.md,
  },
  back: {
    width: BUTTON,
    height: BUTTON,
    borderRadius: BUTTON / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPressed: { backgroundColor: 'rgba(255,255,255,0.2)' },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.onBrand },
});
