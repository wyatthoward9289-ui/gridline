import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TeamArt } from '@/components/team-art';
import { SchoolShield } from '@/components/school-shield';
import { Button, Chip, PressableScale, SectionTitle } from '@/components/ui';
import { SCHOOLS, schoolById } from '@/data';
import { isFlagged } from '@/lib/safety';
import { useStore } from '@/lib/store';
import { BRAND, usePalette } from '@/lib/theme';

const TAGS = ['Highlight', 'Edit', 'Camp', 'History', 'Hype'];

const Preview = ({ uri }: { uri: string }) => {
  const player = useVideoPlayer(uri, (pl) => {
    pl.loop = true;
    pl.muted = true;
    pl.play();
  });
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />;
};

export default function Compose() {
  const p = usePalette();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addClip, profile, follows, homeState } = useStore();
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [tag, setTag] = useState('Highlight');
  const [num, setNum] = useState('');
  const [school, setSchool] = useState(profile.school || follows[0] || 'wl');
  const [error, setError] = useState('');
  const flagged = isFlagged(caption);
  const s = schoolById(school);

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['videos'], allowsEditing: true, videoMaxDuration: 60, quality: 1 });
    if (!res.canceled && res.assets[0]) setVideoUri(res.assets[0].uri);
  };
  const post = () => {
    if (!caption.trim()) return setError('Add a caption first.');
    if (flagged) return setError('Gridline Safety flagged a word in your caption.');
    addClip({
      id: `my${Date.now()}`,
      user: profile.name,
      school,
      tag,
      num: num.replace(/\D/g, '').slice(0, 2) || '1',
      caption: caption.trim(),
      likes: 0,
      comments: [],
      sound: `Original audio · ${profile.name}`,
      videoUri: videoUri ?? undefined,
      mine: true,
    });
    router.back();
  };

  return (
    <ScrollView style={{ backgroundColor: p.bg }} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <PressableScale onPress={pick} style={styles.preview} accessibilityLabel="Choose a video">
        {videoUri ? <Preview uri={videoUri} /> : <TeamArt school={s} big={num ? `#${num}` : undefined} variant="compact" />}
        <View style={styles.pickBtn}>
          <Text style={{ color: '#fff', fontWeight: '800' }}>{videoUri ? '🎥 Change video' : '🎥 Choose a video'}</Text>
        </View>
      </PressableScale>
      <Text style={{ color: p.mute, textAlign: 'center', marginTop: 8, fontSize: 12.5 }}>Trim your video in the picker. Up to 60 seconds.</Text>

      <SectionTitle>Caption</SectionTitle>
      <TextInput
        value={caption}
        onChangeText={(t) => {
          setCaption(t);
          setError('');
        }}
        placeholder="What's happening in this clip?"
        placeholderTextColor={p.mute}
        multiline
        maxLength={220}
        style={[styles.input, { color: p.ink, backgroundColor: p.card, borderColor: flagged ? BRAND.red : p.line }]}
      />
      {flagged ? <Text style={styles.err}>🛡️ Gridline Safety flagged a word. Please keep it clean.</Text> : null}

      <SectionTitle>Type</SectionTitle>
      <View style={styles.wrap}>
        {TAGS.map((t) => (
          <Chip key={t} label={t} small on={tag === t} onPress={() => setTag(t)} />
        ))}
      </View>

      <SectionTitle>School</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
        {SCHOOLS.filter((x) => x.id === profile.school || follows.includes(x.id) || x.state === homeState).map((x) => (
          <PressableScale key={x.id} onPress={() => setSchool(x.id)} style={[styles.school, { borderColor: school === x.id ? BRAND.orange : 'transparent' }]}>
            <SchoolShield school={x} size={44} animate={false} />
            <Text style={{ color: p.ink, fontSize: 11.5, fontWeight: '700' }} numberOfLines={1}>
              {x.name}
            </Text>
          </PressableScale>
        ))}
      </ScrollView>

      <SectionTitle>Jersey number (optional)</SectionTitle>
      <TextInput
        value={num}
        onChangeText={(t) => setNum(t.replace(/\D/g, '').slice(0, 2))}
        keyboardType="number-pad"
        placeholder="7"
        placeholderTextColor={p.mute}
        style={[styles.input, { minHeight: 50, color: p.ink, backgroundColor: p.card, borderColor: p.line }]}
      />

      {error ? <Text style={styles.err}>{error}</Text> : null}
      <Button label="Post clip" kind="orange" onPress={post} style={{ marginHorizontal: 16, marginTop: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  preview: { height: 300, marginHorizontal: 16, marginTop: 16, borderRadius: 20, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', backgroundColor: '#000' },
  pickBtn: { backgroundColor: '#0009', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 14 },
  input: { marginHorizontal: 16, minHeight: 90, borderRadius: 14, borderWidth: 1.5, padding: 12, fontSize: 16, textAlignVertical: 'top' },
  err: { color: BRAND.red, fontWeight: '700', marginHorizontal: 16, marginTop: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 },
  school: { alignItems: 'center', width: 76, gap: 4, padding: 6, borderRadius: 14, borderWidth: 2 },
});
