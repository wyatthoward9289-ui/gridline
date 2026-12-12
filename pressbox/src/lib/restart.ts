import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

// Restart so the new accent color is applied everywhere.
export const restartApp = () => {
  if (Platform.OS === 'web') {
    window.location.reload();
    return;
  }
  try {
    Updates.reloadAsync().catch(() => {});
  } catch {}
};
