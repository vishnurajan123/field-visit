import { Directory, File, Paths } from 'expo-file-system';

/**
 * The image picker returns a file in the cache folder, which the OS may clear.
 * Copy it into the app's document folder so the photo survives restarts.
 */
export async function persistPhoto(pickedUri: string, visitId: string): Promise<string> {
  const dir = new Directory(Paths.document, 'shop-photos');
  if (!dir.exists) dir.create();

  const src = new File(pickedUri);
  const ext = src.extension || '.jpg';
  const dest = new File(dir, `${visitId}${ext}`);
  await src.copy(dest);
  return dest.uri;
}
