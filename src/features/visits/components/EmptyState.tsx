import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '../../../theme';

/** Shown before the first visit of the day. Points at the one action. */
export function EmptyState() {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Ionicons name="storefront-outline" size={40} color={colors.ink} />
      </View>
      <Text style={styles.title}>No visits yet today</Text>
      <Text style={styles.body}>Tap "Log a visit" after each shop. It saves on your phone, signal or not.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: space.xxl, paddingTop: 64, gap: space.md },
  icon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  title: type.heading,
  body: { ...type.body, color: colors.inkSoft, textAlign: 'center', maxWidth: 300 },
});
