import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, space } from '../theme';

/** Red message under a field: icon plus a plain sentence saying how to fix it. */
export function FieldError({ message }: { message: string }) {
  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle-outline" size={16} color={colors.error} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  text: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.error, flexShrink: 1 },
});
