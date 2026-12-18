import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, TAP, type } from '../../../theme';

interface Props {
  value: string | null;
  onChange: (uri: string | null) => void;
}

const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

/** Optional shop-front photo. Camera first; gallery for emulators and old photos. */
export function PhotoPicker({ value, onChange }: Props) {
  const [message, setMessage] = useState<string | null>(null);

  async function takePhoto() {
    setMessage(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setMessage('Camera access is off. Allow it in Settings, or choose from the gallery.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync(OPTIONS);
    if (!result.canceled) onChange(result.assets[0].uri);
  }

  async function choosePhoto() {
    setMessage(null);
    const result = await ImagePicker.launchImageLibraryAsync(OPTIONS);
    if (!result.canceled) onChange(result.assets[0].uri);
  }

  if (value) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.label}>Shop photo</Text>
        <Image source={{ uri: value }} style={styles.preview} accessibilityLabel="Shop photo preview" />
        <View style={styles.row}>
          <SmallButton icon="camera-outline" label="Retake" onPress={takePhoto} />
          <SmallButton icon="trash-outline" label="Remove" onPress={() => onChange(null)} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        Shop photo <Text style={styles.optional}>(optional)</Text>
      </Text>
      <View style={styles.row}>
        <SmallButton icon="camera-outline" label="Take photo" onPress={takePhoto} />
        <SmallButton icon="images-outline" label="From gallery" onPress={choosePhoto} />
      </View>
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

function SmallButton({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.small, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={22} color={colors.ink} />
      <Text style={type.bodyBold}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  label: type.bodyBold,
  optional: { ...type.body, color: colors.inkSoft },
  row: { flexDirection: 'row', gap: space.md },
  small: {
    flex: 1,
    minHeight: TAP,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.inkSoft,
    backgroundColor: colors.surface,
  },
  preview: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: colors.line },
  message: { ...type.small, color: colors.brick },
});
