import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import type { Appearance } from '@/lib/theme';
import { CLIPS, GAMES, REAL_CLIPS, type Clip, type Comment, type Game } from '@/data';

export type Toggles = {
  scores: boolean; live: boolean; commits: boolean; school: boolean;
  priv: boolean; dm: boolean; parent: boolean; filter: boolean; autoplay: boolean; dataSaver: boolean;
};
export type ScoutNote = { grade: string; note: string };
export type Profile = { name: string; role: string; school: string; avatarUri: string | null };

type Persisted = {
  onboarded: boolean;
  profile: Profile;
  follows: string[];
  interests: string[];
  homeState: string;
  toggles: Toggles;
  scout: Record<string, ScoutNote>;
  quizBest: Record<string, number>;
  picks: Record<string, 'home' | 'away'>;
  liked: Record<string, boolean>;
  recent: string[];
  appearance: Appearance;
  accent: string;
  bracketPicks: Record<string, string>; // playoff game id → picked team name
  look: number; // bumps when the default look changes
};

const DEFAULTS: Persisted = {
  onboarded: false,
  profile: { name: 'Wyatt', role: 'Fan', school: 'wl', avatarUri: null },
  follows: ['wl', 'lt'],
  interests: ['Highlights', 'Recruiting', 'Scores'],
  homeState: 'TX',
  toggles: { scores: true, live: true, commits: true, school: true, priv: false, dm: true, parent: false, filter: true, autoplay: true, dataSaver: false },
  scout: {},
  quizBest: {},
  picks: {},
  liked: {},
  recent: [],
  appearance: 'light',
  accent: 'gridline',
  bracketPicks: {},
  look: 2,
};
const KEY = 'gridline.v1';

type Store = Persisted & {
  ready: boolean;
  clips: Clip[];
  games: Game[];
  update: (patch: Partial<Persisted>) => void;
  toggleFollow: (schoolId: string) => void;
  toggleLike: (clipId: string) => void;
  addRecent: (schoolId: string) => void;
  setToggle: (k: keyof Toggles, v: boolean) => void;
  addClip: (clip: Clip) => void;
  addComment: (clipId: string, text: string) => void;
  deleteComment: (clipId: string, commentId: string) => void;
  addChat: (gameId: string, text: string) => void;
};

const Ctx = createContext<Store | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<Persisted>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [clips, setClips] = useState<Clip[]>([...REAL_CLIPS, ...CLIPS]);
  const [games, setGames] = useState<Game[]>(GAMES);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw) as Partial<Persisted>;
          // Look 2 is the light redesign: move everyone to light once; they can still pick Dark in Settings.
          const relook = saved.look !== 2 ? { appearance: 'light' as const, look: 2 } : null;
          setState({ ...DEFAULTS, ...saved, ...relook, toggles: { ...DEFAULTS.toggles, ...saved.toggles }, profile: { ...DEFAULTS.profile, ...saved.profile } });
        }
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const update = useCallback((patch: Partial<Persisted>) => setState((s) => ({ ...s, ...patch })), []);
  const toggleFollow = useCallback(
    (id: string) => setState((s) => ({ ...s, follows: s.follows.includes(id) ? s.follows.filter((x) => x !== id) : [...s.follows, id] })),
    [],
  );
  const toggleLike = useCallback((id: string) => setState((s) => ({ ...s, liked: { ...s.liked, [id]: !s.liked[id] } })), []);
  const addRecent = useCallback((id: string) => setState((s) => (s.recent[0] === id ? s : { ...s, recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })), []);
  const setToggle = useCallback((k: keyof Toggles, v: boolean) => setState((s) => ({ ...s, toggles: { ...s.toggles, [k]: v } })), []);
  const addClip = useCallback((clip: Clip) => setClips((c) => [clip, ...c]), []);
  const newComment = (text: string): Comment => ({ id: `u${Date.now()}`, user: 'you', text, mine: true });
  const addComment = useCallback(
    (clipId: string, text: string) => setClips((cs) => cs.map((c) => (c.id === clipId ? { ...c, comments: [...c.comments, newComment(text)] } : c))),
    [],
  );
  const deleteComment = useCallback(
    (clipId: string, commentId: string) =>
      setClips((cs) => cs.map((c) => (c.id === clipId ? { ...c, comments: c.comments.filter((k) => k.id !== commentId) } : c))),
    [],
  );
  const addChat = useCallback(
    (gameId: string, text: string) => setGames((gs) => gs.map((g) => (g.id === gameId ? { ...g, chat: [...g.chat, newComment(text)] } : g))),
    [],
  );

  const value = useMemo(
    () => ({ ...state, ready, clips, games, update, toggleFollow, toggleLike, addRecent, setToggle, addClip, addComment, deleteComment, addChat }),
    [state, ready, clips, games, update, toggleFollow, toggleLike, addRecent, setToggle, addClip, addComment, deleteComment, addChat],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
};
