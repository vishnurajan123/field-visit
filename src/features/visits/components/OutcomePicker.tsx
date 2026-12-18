import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FieldError } from '../../../components/FieldError';
import { colors, fonts, radius, space, type } from '../../../theme';
import { OUTCOME_LABELS, type Outcome } from '../types';
import { OUTCOME_ICONS } from './outcomeIcons';

interface Props {
  value: Outcome | null;
  onChange: (o: Outcome) => void;
  error?: string | null;
}

const ORDER: Outcome[] = ['order', 'no_order', 'closed', 'follow_up'];

/** Four big tiles, 2x2. One tap, no dropdown. The picked one turns purple with a tick. */
export function OutcomePicker({ value, onChange, error }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>How did it go?</Text>
      <View style={styles.grid} accessibilityRole="radiogroup">
        {ORDER.map((o) => {
          const selected = value === o;
          return (
            <Pressable
              key={o}
              onPress={() => onChange(o)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={OUTCOME_LABELS[o]}
              style={({ pressed }) => [
                styles.tile,
                !!error && styles.tileError,
                selected && styles.selected,
                pressed && !selected && styles.pressed,
              ]}
            >
              <View style={[styles.iconBox, selected && styles.iconBoxSelected]}>
                <Ionicons name={OUTCOME_ICONS[o]} size={20} color={selected ? colors.onBrand : colors.brand} />
              </View>
              <Text style={[styles.tileText, selected && styles.selectedText]}>{OUTCOME_LABELS[o]}</Text>
              {selected && (
                <View style={styles.tick}>
                  <Ionicons name="checkmark" size={15} color={colors.brand} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm + 2, marginTop: space.sm },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    height: 96,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: space.md + 2,
    justifyContent: 'space-between',
  },
  tileError: { borderColor: colors.errorBorder },
  selected: { backgroundColor: colors.brand, borderColor: colors.brand },
  pressed: { backgroundColor: colors.brandWash },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.brandWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: { backgroundColor: 'rgba(255,255,255,0.18)' },
  tileText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  selectedText: { color: colors.onBrand },
  tick: {
    position: 'absolute',
    top: space.md,
    right: space.md,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
