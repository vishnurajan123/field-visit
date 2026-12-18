import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { colors, radius, space, type } from '../theme';
import { FieldError } from './FieldError';
import { FieldLabel } from './FieldLabel';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  optional?: boolean;
  error?: string | null;
}

/** Label above, white input (purple border while typing, red on error), error below. */
export function TextField({ label, optional, error, multiline, ...input }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.wrap}>
      <FieldLabel text={label} optional={optional} />
      <TextInput
        {...input}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={colors.textSoft}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[
          styles.input,
          multiline ? styles.multiline : styles.single,
          focused && styles.focused,
          !!error && styles.errored,
        ]}
      />
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  input: {
    ...type.body,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
  },
  single: { height: 56, fontSize: 17 },
  multiline: { minHeight: 104, paddingVertical: space.md + 2, textAlignVertical: 'top' },
  focused: { borderColor: colors.brand },
  errored: { borderColor: colors.error },
});
