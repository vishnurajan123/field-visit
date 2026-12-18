import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { colors, fonts, radius, space, TAP, type } from '../../../theme';

interface Props {
  offline: boolean;
  failureRate: number;
  onOfflineChange: (v: boolean) => void;
  onFailureRateChange: (v: number) => void;
}

const RATES = [
  { value: 0, label: 'Never' },
  { value: 0.5, label: 'Half the time' },
  { value: 0.9, label: 'Mostly' },
];

/**
 * For reviewers: fake a dead zone or a flaky server without touching the emulator.
 * A quiet link at the end of the list, so it stays out of an agent's way.
 */
export function DevNetworkPanel({ offline, failureRate, onOfflineChange, onFailureRateChange }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.toggle}
      >
        <Ionicons name="cloud-offline-outline" size={18} color={colors.textSoft} />
        <Text style={styles.toggleText}>Test without signal</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSoft} />
      </Pressable>

      {open && (
        <View style={styles.panel}>
          <View style={styles.switchRow}>
            <Text style={[type.body, styles.grow]}>Pretend there's no signal</Text>
            <Switch
              value={offline}
              onValueChange={onOfflineChange}
              accessibilityLabel="Pretend there's no signal"
              trackColor={{ true: colors.brand, false: colors.border }}
              thumbColor={colors.surface}
            />
          </View>
          <Text style={type.label}>Server fails</Text>
          <View style={styles.chips}>
            {RATES.map((r) => {
              const selected = failureRate === r.value;
              return (
                <Pressable
                  key={r.value}
                  onPress={() => onFailureRateChange(r.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[styles.chip, selected && styles.chipOn]}
                >
                  <Text style={[styles.chipText, selected && { color: colors.onBrand }]}>{r.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.xxl },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: TAP },
  toggleText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  panel: {
    marginTop: space.sm,
    padding: space.lg,
    gap: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: TAP,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
  },
  chipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
});
