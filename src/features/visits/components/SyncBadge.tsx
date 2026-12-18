import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, space } from '../../../theme';
import type { Visit } from '../types';

type SyncFields = Pick<Visit, 'syncStatus' | 'attempts' | 'nextAttemptAt' | 'lastError'>;

const TONES = {
  sent: { fg: colors.sent, bg: colors.sentWash, icon: 'checkmark-circle' },
  sending: { fg: colors.brand, bg: colors.brandWash, icon: 'sync-outline' },
  waiting: { fg: colors.waiting, bg: colors.waitingWash, icon: 'time-outline' },
} as const;

/** Plain-words sync state for one visit. */
export function describeSync(visit: SyncFields, now: number) {
  if (visit.syncStatus === 'synced') return { tone: 'sent' as const, label: 'Sent' };
  if (visit.syncStatus === 'syncing') return { tone: 'sending' as const, label: 'Sending' };
  const secs = Math.ceil((visit.nextAttemptAt - now) / 1000);
  if (visit.attempts > 0 && secs > 0) return { tone: 'waiting' as const, label: `Retrying in ${secs}s` };
  return { tone: 'waiting' as const, label: 'Waiting to send' };
}

/** Status chip: icon + word + colour, never colour alone. */
export function SyncBadge({ visit, now }: { visit: SyncFields; now: number }) {
  const { tone, label } = describeSync(visit, now);
  const t = TONES[tone];
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }]} accessibilityLabel={`Sync status: ${label}`}>
      <Ionicons name={t.icon} size={16} color={t.fg} />
      <Text style={[styles.label, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.xs + 2,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.pill,
  },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18 },
});
