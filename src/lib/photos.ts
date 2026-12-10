import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Picker URIs live in a temporary cache that the OS can clear,
 * so copy the photo into the app's document folder before saving its path.
 */
export async function savePhoto(tempUri: string, entryId: string): Promise<string> {
  if (Platform.OS === 'web') return tempUri;
  const dir = new Directory(Paths.document, 'mission-photos');
  if (!dir.exists) dir.create({ idempotent: true });
  const ext = tempUri.split('.').pop()?.split('?')[0] || 'jpg';
  const dest = new File(dir, `${entryId}-${Date.now()}.${ext}`);
  await new File(tempUri).copy(dest);
  return dest.uri;
}

export function deletePhoto(uri?: string) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {}
}
