import { createElement, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/ui';
import { playerUrl, SOURCE_NAME, type ClipLink } from '@/lib/clip-links';

// Web version: an iframe.
export const LinkPlayer = ({ link, active, tall }: { link: ClipLink; active: boolean; tall?: boolean }) => {
  const [playing, setPlaying] = useState(false);
  return (
    <View style={[styles.frame, { aspectRatio: tall ? 9 / 14 : 16 / 9 }]}>
      {playing && active ? (
        createElement('iframe', { src: playerUrl(link), allow: 'autoplay; encrypted-media; fullscreen', allowFullScreen: true, style: { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 } })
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
  play: { width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(255,90,38,0.95)', alignItems: 'center', justifyContent: 'center' },
  label: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
