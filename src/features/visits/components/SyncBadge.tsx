import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../../../theme';
import type { Visit } from '../types';

interface Props {
  visit: Pick<Visit, 'syncStatus' | 'attempts' | 'nextAttemptAt' | 'lastError'>;
  /** Current time, so "retry in 12s" counts down. */
  now: number;
}

/** Plain-words sync state for one visit: icon + word + colour, never colour alone. */
export function describeSync(visit: Props['visit'], now: number) {
  if (visit.syncStatus === 'synced') return { tone: 'done' as const, label: 'Sent' };
  if (visit.syncStatus === 'syncing') return { tone: 'busy' as const, label: 'Sending' };
  const secs = Math.ceil((visit.nextAttemptAt - now) / 1000);
  if (visit.attempts > 0 && secs > 0) {
    return { tone: 'wait' as const, label: `Retrying in ${secs}s` };
  }
  return { tone: 'wait' as const, label: 'Waiting to send' };
}

export function SyncBadge({ visit, now }: Props) {
  const { tone, label } = describeSync(visit, now);
  const fg = tone === 'done' ? colors.leaf : colors.marigold;
  const bg = tone === 'done' ? colors.leafWash : colors.marigoldWash;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]} accessibilityLabel={`Sync status: ${label}`}>
      {tone === 'busy' ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <Ionicons name={tone === 'done' ? 'checkmark-circle' : 'time-outline'} size={16} color={fg} />
      )}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.xs + 2,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 1,
    borderRadius: radius.pill,
  },
  label: { ...type.smallBold },
});
