import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';
import { captureRef } from 'react-native-view-shot';

// Capture a view as a PNG and open the share sheet. Falls back to sharing text.
export const shareView = async (ref: any, fallbackText: string, size?: { width: number; height: number }) => {
  try {
    if (Platform.OS !== 'web' && ref?.current && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(ref, { format: 'png', quality: 1, ...(size ?? {}) });
      await Sharing.shareAsync(uri);
      return;
    }
  } catch {}
  Share.share({ message: fallbackText }).catch(() => {});
};
