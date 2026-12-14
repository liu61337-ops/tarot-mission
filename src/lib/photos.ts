import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * Picker URIs live in a temporary cache that the OS can clear,
 * so copy the photo into the app's document folder before saving its path.
 */
export async function savePhoto(tempUri: string, entryId: string): Promise<string> {
  if (Platform.OS === 'web') return shrinkForWeb(tempUri);
  const dir = new Directory(Paths.document, 'mission-photos');
  if (!dir.exists) dir.create({ idempotent: true });
  const ext = tempUri.split('.').pop()?.split('?')[0] || 'jpg';
  const dest = new File(dir, `${entryId}-${Date.now()}.${ext}`);
  await new File(tempUri).copy(dest);
  return dest.uri;
}

/**
 * On the web a picked photo only exists until the page reloads, so turn it into a small JPEG
 * that can be stored with the entry. Throws if the browser's storage (about 5 MB) has no room for it,
 * because a full storage would also stop new entries from being saved.
 */
async function shrinkForWeb(uri: string): Promise<string> {
  const img = new window.Image();
  img.src = uri;
  await img.decode().catch(() => {
    throw new Error("this browser can't read that image");
  });
  const scale = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const small = canvas.toDataURL('image/jpeg', 0.7);
  URL.revokeObjectURL(uri);

  const testKey = 'tarot:space-test';
  try {
    // Some extra room is left for future notes and draws.
    window.localStorage.setItem(testKey, small + ' '.repeat(100_000));
  } catch {
    throw new Error('browser storage is full');
  } finally {
    window.localStorage.removeItem(testKey);
  }
  return small;
}

export function deletePhoto(uri?: string) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {}
}
