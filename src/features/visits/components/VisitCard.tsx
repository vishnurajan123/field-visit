import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, space, type } from '../../../theme';
import { OUTCOME_LABELS, type Visit } from '../types';
import { OUTCOME_ICONS } from './outcomeIcons';
import { SyncBadge } from './SyncBadge';

interface Props {
  visit: Visit;
  now: number;
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

/** One visit: outcome icon, shop and time, note, then sync status and photo. */
export function VisitCard({ visit, now }: Props) {
  const showError = visit.syncStatus === 'pending' && visit.lastError;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.outcomeIcon}>
          <Ionicons name={OUTCOME_ICONS[visit.outcome]} size={22} color={colors.brand} />
        </View>
        <View style={styles.titles}>
          <Text style={type.cardTitle} numberOfLines={1}>
            {visit.shopName}
          </Text>
          <Text style={type.caption}>{OUTCOME_LABELS[visit.outcome]}</Text>
        </View>
        <Text style={styles.time}>{timeFormat.format(visit.createdAt)}</Text>
      </View>

      {!!visit.note && (
        <Text style={type.body} numberOfLines={3}>
          {visit.note}
        </Text>
      )}

      <View style={styles.bottom}>
        <View style={styles.status}>
          <SyncBadge visit={visit} now={now} />
          {showError && <Text style={type.caption}>Last try: {lowerFirst(visit.lastError!)}</Text>}
        </View>
        {visit.photoUri && (
          <Image source={{ uri: visit.photoUri }} style={styles.thumb} accessibilityLabel="Shop photo" />
        )}
      </View>
    </View>
  );
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.md,
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  outcomeIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brandWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: { flex: 1, minWidth: 0 },
  time: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.textSoft, marginTop: 2 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  status: { flex: 1, gap: space.xs + 2 },
  thumb: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.brandTint },
});
