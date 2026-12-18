import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, shadow, space, TAP, type } from '../../../theme';

interface Props {
  unsynced: number;
  online: boolean;
  syncing: boolean;
  onSendNow: () => void;
}

const visits = (n: number) => (n === 1 ? '1 visit' : `${n} visits`);

/** White card overlapping the header: is anything still only on this phone? */
export function SyncSummary({ unsynced, online, syncing, onSendNow }: Props) {
  let icon: 'cloud-done-outline' | 'cloud-upload-outline' | 'cloud-offline-outline';
  let title: string;
  let body: string;
  let done = false;

  if (unsynced === 0) {
    done = true;
    icon = 'cloud-done-outline';
    title = 'All visits sent';
    body = 'Nothing is waiting on this phone.';
  } else if (!online) {
    icon = 'cloud-offline-outline';
    title = `${visits(unsynced)} saved on this phone`;
    body = "They send on their own when you're back online. Keep logging.";
  } else if (syncing) {
    icon = 'cloud-upload-outline';
    title = `Sending ${visits(unsynced)}...`;
    body = 'Safe on this phone while they go.';
  } else {
    icon = 'cloud-upload-outline';
    title = `${visits(unsynced)} waiting to send`;
    body = 'Safe on this phone. They send on their own.';
  }

  const fg = done ? colors.sent : colors.waiting;
  const bg = done ? colors.sentWash : colors.waitingWash;

  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <View style={[styles.icon, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={24} color={fg} />
      </View>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={type.caption}>{body}</Text>
        {!done && online && !syncing && (
          <Pressable
            onPress={onSendNow}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.buttonText}>Send now</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: space.lg,
    marginTop: -40,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md + 2,
    ...shadow.card,
  },
  icon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  button: {
    alignSelf: 'flex-start',
    marginTop: space.sm + 2,
    height: TAP,
    paddingHorizontal: space.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.brandWash,
    justifyContent: 'center',
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 15, color: colors.brand },
});
