import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';
import { BottomBar } from '../../../components/BottomBar';
import { FieldError } from '../../../components/FieldError';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { Screen } from '../../../components/Screen';
import { ScreenHeader } from '../../../components/ScreenHeader';
import { TextField } from '../../../components/TextField';
import { space, type } from '../../../theme';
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
    <Screen padTop={false}>
      <StatusBar style="light" />
      <ScreenHeader
        title="New visit"
        onBack={() => navigation.goBack()}
        backLabel="Go back without saving"
      />
      {/* Android draws edge-to-edge, so the window no longer shrinks for the keyboard: pad on both platforms. */}
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={type.caption}>Saves on this phone straight away, signal or not.</Text>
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
  form: { paddingHorizontal: space.lg, paddingTop: space.lg, paddingBottom: space.xxxl, gap: space.xxl },
});
