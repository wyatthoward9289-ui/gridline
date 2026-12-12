import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { TeamArt } from '@/components/team-art';
import type { Clip, School } from '@/data';
import { ytThumb } from '@/data/highlights';

// Small clip preview: the real video thumbnail for YouTube highlights, the stadium art otherwise.
export const ClipThumb = ({ clip, school }: { clip: Clip; school: School }) =>
  clip.yt ? (
    <View style={StyleSheet.absoluteFill}>
      <Image source={{ uri: ytThumb(clip.yt) }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient colors={['transparent', 'rgba(10,20,40,0.85)']} style={[StyleSheet.absoluteFill, { top: '45%' }]} />
      <View style={styles.play}>
        <Text style={{ color: '#fff', fontSize: 14 }}>▶</Text>
      </View>
    </View>
  ) : (
    <TeamArt school={school} big={`#${clip.num}`} variant="compact" />
  );

const styles = StyleSheet.create({
  play: { position: 'absolute', top: '38%', alignSelf: 'center', width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,90,38,0.92)', alignItems: 'center', justifyContent: 'center' },
});
