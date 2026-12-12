import { createElement, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { ytThumb } from '@/data/highlights';

// Web version: a plain YouTube iframe.
export const YouTubePlayer = ({ id, active }: { id: string; active: boolean }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <View style={styles.frame}>
      {playing && active ? (
        createElement('iframe', {
          src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`,
          allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
          allowFullScreen: true,
          style: { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 },
        })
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
  play: { width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,90,38,0.95)', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
});
