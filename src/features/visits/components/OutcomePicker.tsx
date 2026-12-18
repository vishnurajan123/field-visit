import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../../../theme';
import { OUTCOME_LABELS, type Outcome } from '../types';

interface Props {
  value: Outcome | null;
  onChange: (o: Outcome) => void;
  error?: string | null;
}

const OPTIONS: { value: Outcome; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: 'order', icon: 'cart-outline' },
  { value: 'no_order', icon: 'close-circle-outline' },
  { value: 'closed', icon: 'lock-closed-outline' },
  { value: 'follow_up', icon: 'calendar-outline' },
];

/** Four big tiles, 2x2. One tap, no dropdown. */
export function OutcomePicker({ value, onChange, error }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>How did it go?</Text>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {OPTIONS.map((o) => {
          const selected = value === o.value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={OUTCOME_LABELS[o.value]}
              style={({ pressed }) => [styles.tile, selected && styles.selected, pressed && styles.pressed]}
            >
              <Ionicons name={o.icon} size={26} color={selected ? colors.onInk : colors.ink} />
              <Text style={[styles.tileText, selected && styles.selectedText]}>{OUTCOME_LABELS[o.value]}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  label: type.bodyBold,
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 84,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: space.md,
    justifyContent: 'space-between',
  },
  selected: { backgroundColor: colors.ink, borderColor: colors.ink },
  pressed: { opacity: 0.85 },
  tileText: type.bodyBold,
  selectedText: { color: colors.onInk },
  error: { ...type.small, color: colors.brick },
});
