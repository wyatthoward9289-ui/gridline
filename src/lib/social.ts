// Live game chat and team alerts from Gridline's online database, updated as they happen.
import { useCallback, useEffect, useState } from 'react';

import { useCloud } from '@/lib/cloud';
import { supabase } from '@/lib/supabase';

export type ChatMessage = { id: number; game_id: string; user_id: string; display_name: string; is_coach: boolean; body: string; created_at: string };

export function useGameChat(gameId: string | undefined) {
  const { session } = useCloud();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading');

  useEffect(() => {
    if (!gameId) return;
    let alive = true;
    supabase
      .from('game_chat')
      .select('*')
      .eq('game_id', gameId)
      .order('created_at', { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) setStatus('offline');
        else {
          setMessages(((data ?? []) as ChatMessage[]).reverse());
          setStatus('ready');
        }
      });
    const channel = supabase
      .channel(`chat-${gameId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'game_chat', filter: `game_id=eq.${gameId}` }, ({ new: m }) =>
        setMessages((old) => (old.some((x) => x.id === (m as ChatMessage).id) ? old : [...old, m as ChatMessage])),
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'game_chat' }, ({ old: m }) =>
        setMessages((old) => old.filter((x) => x.id !== (m as Partial<ChatMessage>).id)),
      )
      .subscribe();
    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, [gameId]);

  const send = useCallback(
    async (body: string) => {
      if (!gameId || !session) return;
      const { data, error } = await supabase.from('game_chat').insert({ game_id: gameId, body }).select().single();
      if (error) throw error;
      setMessages((old) => (old.some((x) => x.id === data.id) ? old : [...old, data as ChatMessage]));
    },
    [gameId, session],
  );

  const remove = useCallback(async (id: number) => {
    const { error } = await supabase.from('game_chat').delete().eq('id', id);
    if (error) throw error;
    setMessages((old) => old.filter((x) => x.id !== id));
  }, []);

  return { messages, status, send, remove, signedIn: !!session, myId: session?.user.id ?? null };
}

export type AlertKind = 'news' | 'schedule' | 'weather' | 'score' | 'tickets';
export const ALERT_KINDS: [AlertKind, string][] = [
  ['news', 'News'],
  ['schedule', 'Schedule change'],
  ['weather', 'Weather'],
  ['score', 'Score'],
  ['tickets', 'Tickets'],
];
export type TeamAlert = { id: number; school_id: string; kind: AlertKind; title: string; body: string | null; poster_name: string; created_at: string };

// Alerts for the schools someone follows, newest first.
export function useTeamAlerts(schoolIds: string[]) {
  const [alerts, setAlerts] = useState<TeamAlert[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'offline'>('loading');
  const key = [...schoolIds].sort().join(',');

  useEffect(() => {
    const ids = key ? key.split(',') : [];
    if (!ids.length) return;
    let alive = true;
    supabase
      .from('team_alerts')
      .select('*')
      .in('school_id', ids)
      .order('created_at', { ascending: false })
      .limit(40)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) setStatus('offline');
        else {
          setAlerts((data ?? []) as TeamAlert[]);
          setStatus('ready');
        }
      });
    const channel = supabase
      .channel(`alerts-${key}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'team_alerts' }, ({ new: a }) => {
        const alert = a as TeamAlert;
        if (ids.includes(alert.school_id)) setAlerts((old) => (old.some((x) => x.id === alert.id) ? old : [alert, ...old]));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'team_alerts' }, ({ old: a }) =>
        setAlerts((old) => old.filter((x) => x.id !== (a as Partial<TeamAlert>).id)),
      )
      .subscribe();
    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, [key]);

  return key ? { alerts, status } : { alerts: [] as TeamAlert[], status: 'ready' as const };
}

export async function postAlert(input: { school_id: string; kind: AlertKind; title: string; body: string }) {
  const { error } = await supabase.from('team_alerts').insert(input);
  if (error) throw error;
}

export async function deleteAlert(id: number) {
  const { error } = await supabase.from('team_alerts').delete().eq('id', id);
  if (error) throw error;
}

export async function reportScore(input: { game_id: string; score_a: number; score_b: number; ot: boolean; status: 'live' | 'final' }) {
  const { error } = await supabase.from('score_reports').insert(input);
  if (error) throw error;
}

// Clips people post by pasting a TikTok, YouTube or Hudl link. Everyone sees them, newest first.
export type ClipPost = { id: number; user_id: string; display_name: string; school_id: string; tag: string; caption: string; source: 'youtube' | 'tiktok' | 'hudl'; url: string; video_id: string; created_at: string };

export function useClipPosts() {
  const [posts, setPosts] = useState<ClipPost[]>([]);
  useEffect(() => {
    let alive = true;
    supabase
      .from('clip_posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data }) => alive && data && setPosts(data as ClipPost[]));
    const channel = supabase
      .channel('clip-posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'clip_posts' }, ({ new: m }) =>
        setPosts((old) => (old.some((x) => x.id === (m as ClipPost).id) ? old : [m as ClipPost, ...old])),
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'clip_posts' }, ({ old: m }) =>
        setPosts((old) => old.filter((x) => x.id !== (m as Partial<ClipPost>).id)),
      )
      .subscribe();
    return () => {
      alive = false;
      supabase.removeChannel(channel);
    };
  }, []);
  return posts;
}

export async function postClipLink(input: { school_id: string; tag: string; caption: string; source: string; url: string; video_id: string }) {
  const { data, error } = await supabase.from('clip_posts').insert(input).select().single();
  if (error) throw error;
  return data as ClipPost;
}

export async function deleteClipPost(id: number) {
  const { error } = await supabase.from('clip_posts').delete().eq('id', id);
  if (error) throw error;
}
