import { StyleSheet, Text } from 'react-native';
import { colors, fonts, type } from '../theme';

/** "Note (optional)": bold label, soft optional marker. */
export function FieldLabel({ text, optional }: { text: string; optional?: boolean }) {
  return (
    <Text style={type.label}>
      {text}
      {optional && <Text style={styles.optional}> (optional)</Text>}
    </Text>
  );
}

const styles = StyleSheet.create({
  optional: { fontFamily: fonts.medium, color: colors.textSoft },
});
