import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon, Press, SchoolLogo } from '@/components/ui';
import { school } from '@/data';
import { useStore } from '@/lib/store';
import { storyRow } from '@/lib/stories';
import { C, alpha } from '@/lib/theme';

// Instagram-style story bubbles: title week, Heisman, then your teams and your state's top 10.
export const StoryRow = () => {
  const { following, homeState } = useStore();
  const stories = storyRow(following, homeState);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 14, paddingBottom: 4 }}>
      {stories.map((s) => {
        const sc = school(s.schoolId);
        return (
          <Press key={s.id} onPress={() => router.push({ pathname: '/story/[id]', params: { id: s.id } })} style={{ alignItems: 'center', width: 72 }}>
            <LinearGradient colors={[C.gold, alpha(C.gold, 0.25)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.ring}>
              <View style={st.inner}>
                {sc ? (
                  <SchoolLogo id={sc.id} name={sc.name} colors={sc.colors} size={52} />
                ) : (
                  <View style={[st.iconBubble, { backgroundColor: C.surface }]}>
                    <Icon name={s.id === 'heisman' ? 'trophy.fill' : 'sparkles'} size={24} color={C.gold} />
                  </View>
                )}
              </View>
            </LinearGradient>
            <Text style={st.label} numberOfLines={1}>{s.title}</Text>
          </Press>
        );
      })}
    </ScrollView>
  );
};

const st = StyleSheet.create({
  ring: { width: 66, height: 66, borderRadius: 20, padding: 1.5 },
  inner: { flex: 1, borderRadius: 19, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  iconBubble: { width: 52, height: 52, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  label: { color: C.sub, fontSize: 11, fontWeight: '600', marginTop: 6, maxWidth: 72 },
});
