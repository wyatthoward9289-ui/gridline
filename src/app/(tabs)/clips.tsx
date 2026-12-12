import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';

import { TeamArt } from '@/components/team-art';
import { LinkPlayer } from '@/components/link-player';
import { YouTubePlayer } from '@/components/youtube-player';
import { SOURCE_NAME } from '@/lib/clip-links';
import { useClipPosts } from '@/lib/social';
import { ytThumb, ytWatch } from '@/data/highlights';
import { fmtShort } from '@/data/recruiting-info';
import { Icon } from '@/components/icon';
import { SchoolShield } from '@/components/school-shield';
import { Display, GlyphTile, Pill, PressableScale, TabHeader, tap } from '@/components/ui';
import { NEWS, schoolById, STATE_NAME, type Clip } from '@/data';
import { useStore } from '@/lib/store';
import { BRAND, formatCount } from '@/lib/theme';

type Feed = 'following' | 'foryou' | 'state' | 'news';

const ClipVideo = ({ uri, active }: { uri: string; active: boolean }) => {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
  });
  useEffect(() => {
    if (active) player.play();
    else player.pause();
  }, [active, player]);
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} />;
};

const ClipCard = memo(function ClipCard({ clip, height, active, bottomPad }: { clip: Clip; height: number; active: boolean; bottomPad: number }) {
  const router = useRouter();
  const { liked, toggleLike, toggles, profile } = useStore();
  const school = schoolById(clip.school);
  const isLiked = !!liked[clip.id];
  const visibleComments = clip.comments.filter((c) => !c.hidden).length;
  const heart = useSharedValue(0);
  const heartStyle = useAnimatedStyle(() => ({ opacity: heart.value, transform: [{ scale: 0.6 + heart.value * 0.6 }] }));
  const lastTap = useRef(0);

  const onSurfacePress = () => {
    const now = Date.now();
    if (now - lastTap.current < 280) {
      if (!isLiked) toggleLike(clip.id);
      tap();
      heart.set(withSequence(withSpring(1, { duration: 250 }), withTiming(0, { duration: 500 })));
    }
    lastTap.current = now;
  };

  const author = clip.mine ? profile.name : clip.user;
  return (
    <View style={{ height, backgroundColor: '#000' }}>
      {clip.yt ? (
        <Image source={{ uri: ytThumb(clip.yt) }} style={StyleSheet.absoluteFill} contentFit="cover" blurRadius={40} />
      ) : clip.videoUri && !toggles.dataSaver ? (
        <ClipVideo uri={clip.videoUri} active={active && toggles.autoplay} />
      ) : (
        <TeamArt school={school} big={`#${clip.num}`} tag={`${clip.tag.toUpperCase()} // ${school.name.toUpperCase()}`} animate={active} seed={clip.id.length + clip.num.length} />
      )}
      {clip.yt || clip.link ? <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)' }]} /> : null}
      <Pressable style={StyleSheet.absoluteFill} onPress={onSurfacePress} accessibilityLabel="Double tap to like" />
      {clip.yt ? (
        <View style={[styles.ytWrap, { top: height * 0.28 }]}>
          <YouTubePlayer id={clip.yt} active={active} />
        </View>
      ) : clip.link ? (
        <View style={[styles.ytWrap, { top: height * 0.12, paddingHorizontal: 40 }]}>
          <LinkPlayer link={clip.link} active={active} tall={clip.link.source === 'tiktok'} />
        </View>
      ) : null}
      <Animated.View pointerEvents="none" style={[styles.bigHeart, heartStyle]}>
        <Text style={{ fontSize: 110 }}>❤️</Text>
      </Animated.View>

      <View style={[styles.rail, { bottom: bottomPad + 16 }]}>
        <PressableScale onPress={() => router.push(`/school/${school.id}`)} accessibilityLabel={`Open ${school.name}`}>
          <SchoolShield school={school} size={50} />
        </PressableScale>
        <PressableScale onPress={() => toggleLike(clip.id)} accessibilityLabel={isLiked ? 'Unlike' : 'Like'} style={styles.railBtn}>
          <Icon name={isLiked ? 'heart.fill' : 'heart'} size={30} color={isLiked ? BRAND.orange : '#fff'} />
          <Text style={styles.railText}>{formatCount(clip.likes + (isLiked ? 1 : 0))}</Text>
        </PressableScale>
{clip.cloudId ? null : (
        <PressableScale onPress={() => router.push(`/comments/${clip.id}`)} accessibilityLabel="Comments" style={styles.railBtn}>
          <Icon name="bubble.right.fill" size={28} />
          <Text style={styles.railText}>{visibleComments}</Text>
        </PressableScale>
        )}
        <PressableScale
          onPress={() => Share.share({ message: `${clip.caption} (via Gridline)` }).catch(() => {})}
          accessibilityLabel="Share"
          style={styles.railBtn}>
          <Icon name="paperplane.fill" size={26} />
          <Text style={styles.railText}>Share</Text>
        </PressableScale>
      </View>

      <View style={[styles.meta, { bottom: bottomPad + 14 }]} pointerEvents="box-none">
        <Pressable
          disabled={!clip.playerId}
          onPress={() => clip.playerId && router.push(`/player/${clip.playerId}`)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
          <Text style={styles.user}>{author}</Text>
          {clip.verified ? <Icon name="checkmark.seal.fill" size={16} color="#5aa0ff" /> : null}
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
          <Pill label={clip.tag.toUpperCase()} color={BRAND.orange} solid />
          {clip.yt ? <Pill label={`${clip.date ? fmtShort(clip.date).toUpperCase() : ''}${clip.len ? ` · ${clip.len}` : ''}`} color="#ffffff" /> : null}
          <Pill label={`${school.name.toUpperCase()}`} color="#ffffff" />
          {clip.sample ? <Pill label="SAMPLE" color="#c9ccd8" /> : null}
        </View>
        <Text style={styles.caption} numberOfLines={3}>
          {clip.caption}
        </Text>
        {clip.yt ? (
          <Text onPress={() => WebBrowser.openBrowserAsync(ytWatch(clip.yt!)).catch(() => {})} style={[styles.sound, { textDecorationLine: 'underline' }]} numberOfLines={1}>
            ▶ Watch on YouTube · {clip.user}
          </Text>
        ) : clip.link ? (
          <Text onPress={() => WebBrowser.openBrowserAsync(clip.link!.url).catch(() => {})} style={[styles.sound, { textDecorationLine: 'underline' }]} numberOfLines={1}>
            ▶ Open on {SOURCE_NAME[clip.link.source]} · posted by {clip.user}
          </Text>
        ) : (
          <Text style={styles.sound} numberOfLines={1}>
            ♪ {clip.sound}
          </Text>
        )}
      </View>
    </View>
  );
});

const NewsFeed = ({ top, bottom }: { top: number; bottom: number }) => {
  const router = useRouter();
  return (
    <ScrollView contentContainerStyle={{ paddingTop: top + 8, paddingBottom: bottom + 24, paddingHorizontal: 14, gap: 12 }} style={{ backgroundColor: '#f4f6fb' }}>
      <Display size={28}>
        High school football news
      </Display>
      {NEWS.map((n) => {
        const sch = schoolById(n.school);
        return (
          <PressableScale key={n.id} onPress={() => router.push(`/news/${n.id}`)} style={styles.news}>
            <View style={[styles.newsArt, { backgroundColor: sch.colors[0] }]}>
              <Text style={{ fontSize: 34 }}>{n.emoji}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: BRAND.orange, fontWeight: '800', fontSize: 12 }}>{n.kicker.toUpperCase()}</Text>
              <Text style={{ color: '#101828', fontWeight: '800', fontSize: 16, lineHeight: 20 }}>{n.title}</Text>
              <Text style={{ color: '#667085', fontSize: 12.5 }}>
                {n.when} · {n.real ? 'Fact-checked' : 'Sample story'}
              </Text>
            </View>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
};

export default function ClipsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { clips: localClips, follows, homeState } = useStore();
  const posts = useClipPosts();
  const clips = useMemo<Clip[]>(
    () => [
      ...posts.map((x) => ({
        id: `post-${x.id}`, cloudId: x.id, user: x.display_name || 'Gridline fan', school: x.school_id, tag: x.tag, num: '', caption: x.caption, likes: 0, comments: [],
        sound: `Posted from ${SOURCE_NAME[x.source]}`, ...(x.source === 'youtube' && x.video_id ? { yt: x.video_id } : { link: { source: x.source, url: x.url, videoId: x.video_id } }),
      })),
      ...localClips,
    ],
    [posts, localClips],
  );
  const [feed, setFeed] = useState<Feed>('foryou');
  const [height, setHeight] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const tabBarSpace = insets.bottom + 56;

  const data = useMemo(() => {
    if (feed === 'following') return clips.filter((c) => follows.includes(c.school));
    if (feed === 'state') return clips.filter((c) => schoolById(c.school).state === homeState);
    return clips;
  }, [clips, feed, follows, homeState]);

  const onViewable = useCallback(({ viewableItems }: { viewableItems: { item: Clip }[] }) => {
    if (viewableItems[0]) setActiveId(viewableItems[0].item.id);
  }, []);
  const renderItem = useCallback(
    ({ item, index }: { item: Clip; index: number }) => (
      <ClipCard clip={item} height={height} active={activeId ? activeId === item.id : index === 0} bottomPad={tabBarSpace} />
    ),
    [height, activeId, tabBarSpace],
  );

  const feeds: [Feed, string][] = [
    ['following', 'Following'],
    ['foryou', 'For you'],
    ['state', STATE_NAME[homeState] ?? homeState],
    ['news', 'News'],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {feed === 'news' ? (
        <NewsFeed top={insets.top + 100} bottom={tabBarSpace} />
      ) : height > 0 && data.length > 0 ? (
        <FlatList
          key={feed}
          data={data}
          keyExtractor={(c) => c.id}
          renderItem={renderItem}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          decelerationRate="fast"
          getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          windowSize={3}
          contentInsetAdjustmentBehavior="never"
        />
      ) : height > 0 ? (
        <View style={styles.empty}>
          <GlyphTile icon="football.fill" size={64} colors={[BRAND.orange, '#ffb08f']} />
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 18, textAlign: 'center' }}>
            {feed === 'following' ? 'No clips from schools you follow yet' : 'No clips from your state yet'}
          </Text>
          <Text style={{ color: '#9aa0b4', textAlign: 'center' }}>Follow more schools in Search, or check the For you feed.</Text>
        </View>
      ) : null}

      <View style={[styles.overlay, feed === 'news' && { experimental_backgroundImage: 'none', backgroundColor: '#f4f6fb' }]} pointerEvents="box-none">
        <TabHeader title="Clips" dark={feed !== 'news'} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18, paddingHorizontal: 16 }}>
          {feeds.map(([k, label]) => (
            <Pressable
              key={k}
              onPress={() => {
                tap();
                setFeed(k);
                setActiveId(null);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: feed === k }}
              style={{ minHeight: 40, justifyContent: 'center' }}>
              <Text style={[styles.feedTab, feed === k && styles.feedTabOn, feed === 'news' && { color: feed === k ? '#101828' : '#667085', textShadowColor: 'transparent' }]}>{label}</Text>
              {feed === k ? <View style={[styles.feedBar, { backgroundColor: BRAND.orange }]} /> : null}
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <PressableScale onPress={() => router.push('/compose')} accessibilityLabel="Post a clip" style={[styles.fab, { backgroundColor: BRAND.orange, top: insets.top + 98 }]}>
        <Icon name="plus" size={22} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  ytWrap: { position: 'absolute', left: 0, right: 0 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: 6, experimental_backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)' },
  feedTab: { color: 'rgba(255,255,255,0.65)', fontWeight: '800', fontSize: 16 },
  feedTabOn: { color: '#fff' },
  feedBar: { position: 'absolute', bottom: 2, left: 0, right: 0, height: 3, borderRadius: 2 },
  rail: { position: 'absolute', right: 10, alignItems: 'center', gap: 18 },
  railBtn: { alignItems: 'center', gap: 3, minWidth: 48 },
  railText: { color: '#fff', fontWeight: '800', fontSize: 12.5, textShadowColor: '#0008', textShadowRadius: 4 },
  meta: { position: 'absolute', left: 14, right: 84 },
  user: { color: '#fff', fontWeight: '900', fontSize: 16.5, textShadowColor: '#0008', textShadowRadius: 4 },
  caption: { color: '#fff', fontSize: 15, lineHeight: 20, marginTop: 8, textShadowColor: '#0008', textShadowRadius: 4 },
  sound: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 6 },
  bigHeart: { position: 'absolute', alignSelf: 'center', top: '38%' },
  news: { flexDirection: 'row', gap: 12, backgroundColor: '#ffffff', borderRadius: 22, padding: 12, borderCurve: 'continuous', boxShadow: '0 6px 18px rgba(16,24,40,0.07)' },
  newsArt: { width: 74, height: 74, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 30 },
  fab: { position: 'absolute', right: 14, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.35)' },
});
