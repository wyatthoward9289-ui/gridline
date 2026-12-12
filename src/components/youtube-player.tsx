import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { WebView } from 'react-native-webview';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { ytThumb } from '@/data/highlights';

// Plays a YouTube highlight inside the app. Shows the thumbnail until you tap play.
const embedHtml = (id: string) => `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:#000}iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style></head><body><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;

export const YouTubePlayer = ({ id, active }: { id: string; active: boolean }) => {
  const [playing, setPlaying] = useState(false);
  const on = playing && active;
  return (
    <View style={styles.frame}>
      {on ? (
        <WebView
          source={{ html: embedHtml(id), baseUrl: 'https://gridline.app' }}
          style={StyleSheet.absoluteFill}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo
          javaScriptEnabled
          scrollEnabled={false}
        />
      ) : (
        <>
          <Image source={{ uri: ytThumb(id) }} style={StyleSheet.absoluteFill} contentFit="cover" />
          <View style={styles.center} pointerEvents="box-none">
            <PressableScale onPress={() => setPlaying(true)} style={styles.play} accessibilityLabel="Play highlight">
              <Icon name="play.fill" size={30} color="#fff" />
            </PressableScale>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>▶ YouTube</Text>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', overflow: 'hidden' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  play: { width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,90,38,0.95)', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,0.35)' },
  badge: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
