import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Banner, Body, Button, StateMessage } from '@/components/ui';
import { Colors, Column, Fonts, Spacing } from '@/constants/theme';
import { useStore, type Entry } from '@/context/app-store';
import { missionText } from '@/constants/missions';
import { cardName, useT } from '@/i18n';
import { devFlag, useDevFlags } from '@/lib/dev-flags';
import { haptics } from '@/lib/haptics';
import { deletePhoto, savePhoto } from '@/lib/photos';

export default function CompleteMissionScreen() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();
  const { entries, hydrated } = useStore();
  const { t } = useT();
  const entry = entries.find((e) => e.id === id);

  // The form starts from the saved entry, so wait until saved data has loaded.
  if (!hydrated) return <StateMessage loading title={t.openingCollection} />;
  if (!entry) return <StateMessage icon="?" title={t.entryNotFound} />;
  return <CompleteForm key={entry.id} entry={entry} edit={!!edit} />;
}

function CompleteForm({ entry, edit }: { entry: Entry; edit: boolean }) {
  const { updateEntry } = useStore();
  const { t, lang } = useT();
  const devCameraTest = useDevFlags().cameraDenied;

  const [photo, setPhoto] = useState<string | undefined>(entry.draft?.photoUri ?? entry.photoUri);
  const [note, setNote] = useState(entry.draft?.note ?? entry.note ?? '');
  const [restored, setRestored] = useState(!!entry.draft); // opened with a draft from last time
  const [permMessage, setPermMessage] = useState<string>();

  /** Save the unfinished photo/note right away, so closing the app can't lose them. */
  const keepDraft = (nextNote: string, nextPhoto?: string) => {
    const changed = nextNote !== (entry.note ?? '') || nextPhoto !== entry.photoUri;
    // On the web a picked photo only exists until the page reloads, so only the note is kept.
    const photoUri = nextPhoto?.startsWith('blob:') ? undefined : nextPhoto;
    updateEntry(entry.id, { draft: changed ? { note: nextNote, photoUri } : undefined });
  };

  const changeNote = (text: string) => {
    setNote(text);
    keepDraft(text, photo);
  };

  const changePhoto = async (tempUri: string) => {
    try {
      const uri = await savePhoto(tempUri, entry.id);
      if (photo !== entry.photoUri) deletePhoto(photo); // replaced an earlier unsaved photo
      setPhoto(uri);
      keepDraft(note, uri);
    } catch (e) {
      setPermMessage(t.saveFailed(e instanceof Error ? e.message : '?'));
    }
  };

  const discardDraft = () => {
    if (photo !== entry.photoUri) deletePhoto(photo);
    setPhoto(entry.photoUri);
    setNote(entry.note ?? '');
    setRestored(false);
    updateEntry(entry.id, { draft: undefined });
  };

  const takePhoto = async () => {
    setPermMessage(undefined);
    const perm = devFlag('cameraDenied') ? { granted: false } : await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setPermMessage(t.cameraOff);
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) await changePhoto(res.assets[0].uri);
  };

  const pickPhoto = async () => {
    setPermMessage(undefined);
    // The system photo picker doesn't need a library permission on recent iOS/Android.
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) await changePhoto(res.assets[0].uri);
  };

  const save = () => {
    // The photo was already copied into the app's own folder when it was picked.
    if (photo !== entry.photoUri) deletePhoto(entry.photoUri);
    updateEntry(entry.id, {
      photoUri: photo,
      note: note.trim() || undefined,
      completedAt: entry.completedAt ?? new Date().toISOString(),
      draft: undefined,
    });
    if (!entry.completedAt) haptics.reveal(); // first time stamping this card
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{cardName(entry.cardId, entry.cardName, lang).toUpperCase()}</Text>
        <Text style={styles.mission}>{missionText(entry, lang) ?? t.reflect}</Text>

        {restored ? (
          <View style={{ gap: Spacing.two }}>
            <Banner text={t.draftRestored} />
            <Button label={t.draftDiscard} variant="ghost" onPress={discardDraft} />
          </View>
        ) : null}

        <View style={styles.photoBox}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photo} contentFit="cover" accessibilityLabel={t.photoA11y} />
          ) : (
            <Body muted style={{ textAlign: 'center' }}>{t.photoPrompt}</Body>
          )}
        </View>

        <View style={styles.row}>
          {Platform.OS !== 'web' || devCameraTest ? (
            <Button label={t.takePhoto} hint={t.a11y.takePhotoHint} variant="ghost" onPress={takePhoto} style={{ flex: 1 }} />
          ) : null}
          <Button label={t.choosePhoto} hint={t.a11y.choosePhotoHint} variant="ghost" onPress={pickPhoto} style={{ flex: 1 }} />
        </View>

        {permMessage ? (
          <View style={{ gap: Spacing.two }}>
            <Banner text={permMessage} tone="warn" />
            <Button label={t.openSettings} hint={t.a11y.settingsHint} variant="ghost" onPress={() => Linking.openSettings()} />
          </View>
        ) : null}

        <TextInput
          value={note}
          onChangeText={changeNote}
          placeholder={t.notePlaceholder}
          placeholderTextColor={Colors.muted}
          maxLength={120}
          style={styles.input}
          returnKeyType="done"
          accessibilityLabel={t.noteA11y}
        />
        <Text style={styles.counter}>{note.length}/120</Text>

        <Button
          hint={t.a11y.stampHint}
          label={edit ? t.saveChanges : t.stampCard}
          onPress={save}
          disabled={!photo && !note.trim()}
        />
        {!photo && !note.trim() ? <Body muted style={{ textAlign: 'center' }}>{t.addPhotoOrNote}</Body> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { ...Column, padding: Spacing.four, gap: Spacing.three, paddingBottom: 60 },
  label: { color: Colors.gold, letterSpacing: 2, fontSize: 12, fontWeight: '700' },
  mission: { fontFamily: Fonts?.serif, color: Colors.text, fontSize: 22, lineHeight: 30 },
  photoBox: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: Spacing.three,
  },
  photo: { ...StyleSheet.absoluteFill },
  row: { flexDirection: 'row', gap: Spacing.two },
  input: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
    color: Colors.text,
    fontSize: 16,
  },
  counter: { color: Colors.muted, fontSize: 12, textAlign: 'right', marginTop: -8 },
});
