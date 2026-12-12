import * as Updates from 'expo-updates';
import { DevSettings, Platform } from 'react-native';

// Restart so the new accent color is applied everywhere.
export const restartApp = () => {
  if (Platform.OS === 'web') {
    window.location.reload();
    return;
  }
  Updates.reloadAsync().catch(() => DevSettings.reload());
};
