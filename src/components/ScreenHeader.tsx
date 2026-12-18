import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space, TAP } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
  onBack: () => void;
  /** What going back does, for screen readers. */
  backLabel?: string;
}

// Each platform's own back glyph: Android users expect the arrow, iOS users the chevron.
const BACK_ICON = Platform.OS === 'ios' ? 'chevron-back' : 'arrow-back';

/**
 * Purple header for screens pushed on top of Today: back button, title, one line of reassurance.
 * Same colour and rounded bottom as the Today header, so the app reads as one piece.
 * Draws behind the status bar, so pair it with a light StatusBar.
 */
export function ScreenHeader({ title, subtitle, onBack, backLabel = 'Go back' }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
      <View style={styles.row}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={8}
          style={({ pressed }) => [styles.back, pressed && styles.backPressed]}
        >
          <Ionicons name={BACK_ICON} size={24} color={colors.onBrand} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
          {title}
        </Text>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
    gap: space.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: {
    width: TAP,
    height: TAP,
    borderRadius: TAP / 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPressed: { backgroundColor: 'rgba(255,255,255,0.3)' },
  title: {
    flex: 1,
    fontFamily: fonts.extrabold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
    color: colors.onBrand,
  },
  // Lines up under the title, not under the back button.
  subtitle: {
    marginLeft: TAP + space.md,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onBrand,
    opacity: 0.85,
  },
});
