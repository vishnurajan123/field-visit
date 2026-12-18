import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomBar } from '../../../components/BottomBar';
import { FieldError } from '../../../components/FieldError';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { Screen } from '../../../components/Screen';
import { TextField } from '../../../components/TextField';
import { colors, space, TAP, type } from '../../../theme';
import { OutcomePicker } from '../components/OutcomePicker';
import { PhotoPicker } from '../components/PhotoPicker';
import { useSaveVisit, validateDraft, type DraftErrors, type VisitDraft } from '../hooks/useSaveVisit';

const EMPTY: VisitDraft = { shopName: '', outcome: null, note: '', photoUri: null };

export function LogVisitScreen() {
  const navigation = useNavigation();
  const { save, saving, saveError } = useSaveVisit();
  const [draft, setDraft] = useState<VisitDraft>(EMPTY);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [tried, setTried] = useState(false);

  function update(patch: Partial<VisitDraft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    // After the first failed attempt, clear errors as the agent fixes them.
    if (tried) setErrors(validateDraft(next));
  }

  async function onSave() {
    setTried(true);
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0 || !draft.outcome) return;
    const ok = await save({ ...draft, outcome: draft.outcome });
    if (ok) navigation.goBack();
  }

  return (
    <Screen>
      <StatusBar style="dark" />
      {/* Android draws edge-to-edge, so the window no longer shrinks for the keyboard: pad on both platforms. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <View style={styles.header}>
          <Text style={type.title} accessibilityRole="header">
            New visit
          </Text>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close without saving"
            style={({ pressed }) => [styles.close, pressed && { backgroundColor: colors.brandWash }]}
          >
            <Ionicons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>
        <Text style={styles.subtitle}>Saves on this phone straight away, signal or not.</Text>

        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <TextField
            label="Shop name"
            value={draft.shopName}
            onChangeText={(shopName) => update({ shopName })}
            placeholder="e.g. Lakshmi Stores"
            autoFocus
            autoCapitalize="words"
            returnKeyType="next"
            error={errors.shopName}
          />
          <OutcomePicker value={draft.outcome} onChange={(outcome) => update({ outcome })} error={errors.outcome} />
          <TextField
            label="Note"
            optional
            placeholder="Anything to remember for next time"
            value={draft.note}
            onChangeText={(note) => update({ note })}
            multiline
          />
          <PhotoPicker value={draft.photoUri} onChange={(photoUri) => update({ photoUri })} />
        </ScrollView>

        <BottomBar>
          {saveError ? <FieldError message={saveError} /> : null}
          <PrimaryButton label="Save visit" icon="checkmark" onPress={onSave} loading={saving} />
        </BottomBar>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: space.xl,
    paddingRight: space.lg,
    paddingTop: space.xl,
    paddingBottom: space.sm,
  },
  close: {
    width: TAP,
    height: TAP,
    borderRadius: TAP / 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: { ...type.caption, marginHorizontal: space.xl, marginBottom: space.xl },
  form: { paddingHorizontal: space.lg, paddingBottom: space.xxxl, gap: space.xxl },
});
