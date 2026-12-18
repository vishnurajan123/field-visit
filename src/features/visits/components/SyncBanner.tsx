import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '../../../theme';

interface Props {
  unsynced: number;
  online: boolean;
  syncing: boolean;
  onSendNow: () => void;
}

const visits = (n: number) => (n === 1 ? '1 visit' : `${n} visits`);

/** The one thing the agent needs to know: is anything still only on this phone? */
export function SyncBanner({ unsynced, online, syncing, onSendNow }: Props) {
  if (unsynced === 0) {
    return (
      <View style={[styles.banner, styles.done]}>
        <Ionicons name="cloud-done-outline" size={22} color={colors.leaf} />
        <Text style={[styles.text, { color: colors.leaf }]}>All visits sent</Text>
      </View>
    );
  }

  const message = online
    ? syncing
      ? `Sending ${visits(unsynced)}...`
      : `${visits(unsynced)} waiting to send. They're safe on this phone.`
    : `No signal. ${visits(unsynced)} saved on this phone, they'll send when you're back online.`;

  return (
    <View style={[styles.banner, styles.waiting]} accessibilityLiveRegion="polite">
      <Ionicons name={online ? 'cloud-upload-outline' : 'cloud-offline-outline'} size={22} color={colors.marigold} />
      <Text style={[styles.text, styles.grow]}>{message}</Text>
      {online && !syncing && (
        <Pressable onPress={onSendNow} hitSlop={12} accessibilityRole="button" style={styles.action}>
          <Text style={styles.actionText}>Send now</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginHorizontal: space.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
  },
  done: { backgroundColor: colors.leafWash },
  waiting: { backgroundColor: colors.marigoldWash },
  text: { ...type.body, fontSize: 16 },
  grow: { flex: 1 },
  action: { paddingVertical: space.sm, paddingHorizontal: space.sm },
  actionText: { ...type.bodyBold, color: colors.ink, textDecorationLine: 'underline' },
});
