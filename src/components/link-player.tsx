import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { playerUrl, SOURCE_NAME, type ClipLink } from '@/lib/clip-links';

// Plays a posted TikTok or Hudl clip inside the app. Nothing loads until you tap play.
export const LinkPlayer = ({ link, active, tall }: { link: ClipLink; active: boolean; tall?: boolean }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <View style={[styles.frame, { aspectRatio: tall ? 9 / 14 : 16 / 9 }]}>
      {playing && active ? (
        <WebView source={{ uri: playerUrl(link) }} style={StyleSheet.absoluteFill} allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} allowsFullscreenVideo javaScriptEnabled />
      ) : (
        <View style={styles.center}>
          <PressableScale onPress={() => setPlaying(true)} style={styles.play} accessibilityLabel={`Play ${SOURCE_NAME[link.source]} clip`}>
            <Icon name="play.fill" size={30} color="#fff" />
          </PressableScale>
          <Text style={styles.label}>Tap to play · {SOURCE_NAME[link.source]}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { width: '100%', backgroundColor: 'rgba(0,0,0,0.55)', overflow: 'hidden' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 10 },
  play: { width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,90,38,0.95)', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' },
  label: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
