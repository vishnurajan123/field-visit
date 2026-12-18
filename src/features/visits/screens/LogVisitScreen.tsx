import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={type.title}>New visit</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close without saving"
            hitSlop={8}
            style={styles.close}
          >
            <Ionicons name="close" size={28} color={colors.ink} />
          </Pressable>
        </View>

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
            hint="Optional. Anything to remember for next time."
            value={draft.note}
            onChangeText={(note) => update({ note })}
            multiline
          />
          <PhotoPicker value={draft.photoUri} onChange={(photoUri) => update({ photoUri })} />
        </ScrollView>

        <View style={styles.footer}>
          {saveError && <Text style={styles.saveError}>{saveError}</Text>}
          <PrimaryButton label="Save visit" icon="checkmark" onPress={onSave} loading={saving} />
        </View>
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
    paddingLeft: space.lg,
    paddingRight: space.sm,
    paddingVertical: space.md,
  },
  close: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  form: { padding: space.lg, gap: space.xl },
  footer: {
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.paper,
  },
  saveError: { ...type.small, color: colors.brick },
});
