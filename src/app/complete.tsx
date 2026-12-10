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
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { useStore } from '@/context/app-store';
import { missionText } from '@/constants/missions';
import { cardName, useT } from '@/i18n';
import { devFlag, useDevFlags } from '@/lib/dev-flags';
import { haptics } from '@/lib/haptics';
import { deletePhoto, savePhoto } from '@/lib/photos';
import { getAchievements } from '@/lib/progress';
import { sound } from '@/lib/sound';

export default function CompleteMissionScreen() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();
  const { entries, updateEntry, seenAchievements } = useStore();
  const { t, lang } = useT();
  const devCameraTest = useDevFlags().cameraDenied;
  const entry = entries.find((e) => e.id === id);

  const [photo, setPhoto] = useState<string | undefined>(entry?.photoUri);
  const [note, setNote] = useState(entry?.note ?? '');
  const [permMessage, setPermMessage] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (!entry) return <StateMessage icon="?" title={t.entryNotFound} />;

  const takePhoto = async () => {
    setPermMessage(undefined);
    const perm = devFlag('cameraDenied') ? { granted: false } : await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setPermMessage(t.cameraOff);
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const pickPhoto = async () => {
    setPermMessage(undefined);
    // The system photo picker doesn't need a library permission on recent iOS/Android.
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled) setPhoto(res.assets[0].uri);
  };

  const save = async () => {
    setSaving(true);
    try {
      let photoUri = entry.photoUri;
      if (photo && photo !== entry.photoUri) {
        photoUri = await savePhoto(photo, entry.id);
        deletePhoto(entry.photoUri);
      }
      const patch = { photoUri, note: note.trim() || undefined, completedAt: entry.completedAt ?? new Date().toISOString() };
      updateEntry(entry.id, patch);
      if (!entry.completedAt) {
        // First time stamping this card: stamp sound, and the achievement sound if stamping unlocked one.
        sound.stamp();
        haptics.reveal();
        const after = entries.map((e) => (e.id === entry.id ? { ...e, ...patch } : e));
        const unlockedNow = getAchievements(after).find((a) => a.unlocked && !seenAchievements.includes(a.id));
        if (unlockedNow) setTimeout(() => sound.achievement(unlockedNow.id), 700);
      }
      router.back();
    } catch (e) {
      setPermMessage(t.saveFailed(e instanceof Error ? e.message : '?'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{cardName(entry.cardId, entry.cardName, lang).toUpperCase()}</Text>
        <Text style={styles.mission}>{missionText(entry, lang) ?? t.reflect}</Text>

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
          onChangeText={setNote}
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
          label={saving ? t.saving : edit ? t.saveChanges : t.stampCard}
          onPress={save}
          disabled={saving || (!photo && !note.trim())}
        />
        {!photo && !note.trim() ? <Body muted style={{ textAlign: 'center' }}>{t.addPhotoOrNote}</Body> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: Spacing.four, gap: Spacing.three, paddingBottom: 60 },
  label: { color: Colors.gold, letterSpacing: 2, fontSize: 12, fontWeight: '700' },
  mission: { fontFamily: Fonts?.serif, color: Colors.text, fontSize: 22, lineHeight: 30 },
  photoBox: {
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
