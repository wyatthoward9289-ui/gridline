import { router, useLocalSearchParams } from 'expo-router';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { GlassButton } from '@/components/glass';
import { openSchool } from '@/components/rows';
import { Press, SchoolLogo } from '@/components/ui';
import { db, school } from '@/data';
import { C } from '@/lib/theme';

export default function Watch() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const h = db.highlights.find((x) => x.yt === id);
  const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
  const H = (width * 9) / 16;
  return (
    <View style={{ flex: 1, backgroundColor: '#000', paddingTop: insets.top + 60 }}>
      <View style={{ width, height: H, backgroundColor: '#000' }}>
        {Platform.OS === 'web' ? (
          <iframe src={src} style={{ width: '100%', height: '100%', border: 0 }} allow="autoplay; encrypted-media; fullscreen" />
        ) : (
          <WebView source={{ uri: src }} style={StyleSheet.absoluteFill} allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} allowsFullscreenVideo />
        )}
      </View>
      {h ? (
        <View style={{ padding: 20, gap: 8 }}>
          <Text style={{ color: C.text, fontSize: 19, fontWeight: '800', lineHeight: 24 }}>{h.title}</Text>
          <Text style={{ color: C.sub, fontSize: 14 }}>{h.channel} · {h.len} · {new Date(`${h.date}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
            {h.schools.map((sid) => {
              const s = school(sid);
              return s ? (
                <Press key={sid} onPress={() => { router.back(); setTimeout(() => openSchool(sid), 250); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.surface, borderRadius: 14, padding: 8, paddingRight: 14 }}>
                  <SchoolLogo id={s.id} name={s.name} colors={s.colors} size={30} />
                  <Text style={{ color: C.text, fontWeight: '700' }}>{s.name}</Text>
                </Press>
              ) : null;
            })}
          </View>
        </View>
      ) : null}
      <View style={{ position: 'absolute', top: insets.top + 8, left: 16 }}>
        <GlassButton icon="xmark" label="Close" onPress={() => router.back()} />
      </View>
    </View>
  );
}
