import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, shadow, space, type } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
}

/** The one big action on a screen. Full width, 56 tall, brand purple. */
export function PrimaryButton({ label, onPress, icon, disabled, loading }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={({ pressed }) => [styles.button, inactive && styles.inactive, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onBrand} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={22} color={colors.onBrand} />}
          <Text style={type.button}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm + 2,
    paddingHorizontal: space.xxl,
    ...shadow.button,
  },
  inactive: { opacity: 0.5 },
  pressed: { backgroundColor: colors.brandDeep, transform: [{ scale: 0.99 }] },
});
