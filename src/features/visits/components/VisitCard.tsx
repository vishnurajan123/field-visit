import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../../../theme';
import { OUTCOME_LABELS, type Visit } from '../types';
import { SyncBadge } from './SyncBadge';

interface Props {
  visit: Visit;
  now: number;
  isLast: boolean;
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

/**
 * One stop on today's route. Time on the left, a rail with a node
 * (filled green = sent, hollow marigold = still on the phone), details on the right.
 */
export function VisitCard({ visit, now, isLast }: Props) {
  const sent = visit.syncStatus === 'synced';
  return (
    <View style={styles.row}>
      <Text style={styles.time}>{timeFormat.format(visit.createdAt)}</Text>

      <View style={styles.rail}>
        <View style={[styles.node, sent ? styles.nodeSent : styles.nodeWaiting]}>
          {sent && <Ionicons name="checkmark" size={12} color={colors.onInk} />}
        </View>
        {!isLast && <View style={styles.line} />}
      </View>

      <View style={styles.body}>
        <View style={styles.headline}>
          <View style={styles.text}>
            <Text style={styles.shop} numberOfLines={1}>
              {visit.shopName}
            </Text>
            <Text style={styles.outcome}>{OUTCOME_LABELS[visit.outcome]}</Text>
          </View>
          {visit.photoUri && (
            <Image source={{ uri: visit.photoUri }} style={styles.thumb} accessibilityLabel="Shop photo" />
          )}
        </View>
        {!!visit.note && (
          <Text style={styles.note} numberOfLines={2}>
            {visit.note}
          </Text>
        )}
        <SyncBadge visit={visit} now={now} />
        {!sent && visit.lastError && <Text style={styles.error}>Last try: {visit.lastError}</Text>}
      </View>
    </View>
  );
}

const NODE = 18;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: space.lg },
  time: { ...type.smallBold, width: 72, paddingTop: 2, textAlign: 'right' },
  rail: { width: 36, alignItems: 'center' },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    marginTop: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeSent: { backgroundColor: colors.leaf },
  nodeWaiting: { borderWidth: 3, borderColor: colors.marigoldDot, backgroundColor: colors.paper },
  line: { flex: 1, width: 2, backgroundColor: colors.line, marginVertical: space.xs },
  body: { flex: 1, gap: space.sm, paddingBottom: space.xl },
  headline: { flexDirection: 'row', gap: space.md },
  text: { flex: 1 },
  shop: type.heading,
  outcome: { ...type.body, color: colors.inkSoft },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.line },
  note: type.body,
  error: type.small,
});
