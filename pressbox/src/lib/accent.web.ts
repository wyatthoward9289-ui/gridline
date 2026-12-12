const KEY = 'pressbox.accent';
export const savedAccent = (): string | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const saveAccent = (hex: string) => {
  try {
    localStorage.setItem(KEY, hex);
  } catch {}
};
