import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { FieldError } from '../../../components/FieldError';
import { FieldLabel } from '../../../components/FieldLabel';
import { colors, fonts, radius, space } from '../../../theme';

interface Props {
  value: string | null;
  onChange: (uri: string | null) => void;
}

const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };
type IconName = keyof typeof Ionicons.glyphMap;

/** Optional shop-front photo. Camera first; gallery for emulators and older photos. */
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

  return (
    <View style={styles.wrap}>
      <FieldLabel text="Shop photo" optional />
      {value ? (
        <>
          <Image source={{ uri: value }} style={styles.preview} accessibilityLabel="Shop photo preview" />
          <View style={styles.row}>
            <RowButton icon="camera-outline" label="Retake" onPress={takePhoto} />
            <RowButton icon="trash-outline" label="Remove" onPress={() => onChange(null)} />
          </View>
        </>
      ) : (
        <View style={styles.row}>
          <AddTile icon="camera-outline" label="Take photo" onPress={takePhoto} />
          <AddTile icon="images-outline" label="From gallery" onPress={choosePhoto} />
        </View>
      )}
      {message ? <FieldError message={message} /> : null}
    </View>
  );
}

/** Dashed tile shown before a photo is added. */
function AddTile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.addTile, pressed && { backgroundColor: colors.brandWash }]}
    >
      <Ionicons name={icon} size={24} color={colors.brand} />
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

/** Outline button under the photo preview. */
function RowButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.rowButton, pressed && { backgroundColor: colors.brandWash }]}
    >
      <Ionicons name={icon} size={18} color={colors.text} />
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm + 2 },
  addTile: {
    flex: 1,
    height: 88,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.brandDash,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs + 2,
  },
  rowButton: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  preview: { width: '100%', height: 196, borderRadius: radius.xl, backgroundColor: colors.brandTint },
});
