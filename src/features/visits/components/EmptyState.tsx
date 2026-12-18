import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '../../../theme';

/** Shown before the first visit of the day. Points at the one action. */
export function EmptyState() {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Ionicons name="storefront-outline" size={56} color={colors.brand} />
      </View>
      <Text style={type.heading}>No visits yet today</Text>
      <Text style={styles.body}>Log each shop as you leave it. Visits save on your phone, even with no signal.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 72, paddingBottom: space.xxxl, gap: space.md },
  icon: {
    width: 112,
    height: 112,
    borderRadius: 36,
    backgroundColor: colors.brandWash,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  body: { ...type.body, color: colors.textSoft, textAlign: 'center' },
});
