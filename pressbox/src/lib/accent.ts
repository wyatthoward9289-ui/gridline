import Storage from 'expo-sqlite/kv-store';

// Read synchronously at startup so every style sheet is built with the user's accent color.
const KEY = 'pressbox.accent';
export const savedAccent = (): string | null => {
  try {
    return Storage.getItemSync(KEY);
  } catch {
    return null;
  }
};
export const saveAccent = (hex: string) => {
  try {
    Storage.setItemSync(KEY, hex);
  } catch {}
};
