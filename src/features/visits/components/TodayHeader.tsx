import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space, type } from '../../../theme';

interface Props {
  date: number;
  count: number;
  online: boolean;
  /** Extra space at the bottom for the summary card that overlaps it. */
  overlap: boolean;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

/** Purple header: date, "Today", visit count, and a "No signal" pill when offline. */
export function TodayHeader({ date, count, online, overlap }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.xxl, paddingBottom: overlap ? 64 : space.xxxl }]}>
      <View style={styles.row}>
        <Text style={styles.date}>{dateFormat.format(date)}</Text>
        {!online && (
          <View style={styles.pill}>
            <Ionicons name="cloud-offline-outline" size={14} color={colors.onBrand} />
            <Text style={styles.pillText}>No signal</Text>
          </View>
        )}
      </View>
      <View style={[styles.row, styles.bottomRow]}>
        <Text style={[type.display, styles.onBrand]} accessibilityRole="header">
          Today
        </Text>
        <Text style={styles.count} accessibilityLabel={`${count} ${count === 1 ? 'visit' : 'visits'}`}>
          <Text style={styles.countNumber}>{count}</Text> {count === 1 ? 'visit' : 'visits'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.xl,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
    gap: space.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bottomRow: { alignItems: 'flex-end' },
  date: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.onBrand, opacity: 0.85 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    paddingHorizontal: space.md - 2,
    paddingVertical: space.xs,
  },
  pillText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.onBrand },
  onBrand: { color: colors.onBrand },
  count: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 34, color: colors.onBrand },
  countNumber: { fontFamily: fonts.extrabold, fontSize: 28 },
});
