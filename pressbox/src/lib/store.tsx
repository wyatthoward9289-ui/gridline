import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

// Everything the app remembers on this phone. No account needed.
export type Tier = 'Must get' | 'High' | 'Watch';
export type BoardItem = { id: string; tier: Tier; note: string; added: string };
export type Pick = { gameId: string; team: 'a' | 'b' };
type State = {
  onboarded: boolean;
  homeState: string;
  following: string[];
  board: BoardItem[];
  picks: Record<string, 'a' | 'b'>;
  favoriteCollege?: string;
  heismanPick?: string;
  reminders?: string[];
};
const DEFAULT: State = { onboarded: false, homeState: 'TX', following: [], board: [], picks: {} };
const KEY = 'pressbox.v1';

type Ctx = State & {
  ready: boolean;
  set: (p: Partial<State>) => void;
  toggleFollow: (id: string) => void;
  isFollowing: (id: string) => boolean;
  toggleBoard: (id: string) => void;
  onBoard: (id: string) => BoardItem | undefined;
  updateBoard: (id: string, p: Partial<BoardItem>) => void;
  pick: (gameId: string, team: 'a' | 'b') => void;
};
const StoreCtx = createContext<Ctx | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...DEFAULT, ...JSON.parse(raw) });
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

  const value = useMemo<Ctx>(() => {
    const set = (p: Partial<State>) => setState((s) => ({ ...s, ...p }));
    return {
      ...state,
      ready,
      set,
      toggleFollow: (id) => setState((s) => ({ ...s, following: s.following.includes(id) ? s.following.filter((x) => x !== id) : [...s.following, id] })),
      isFollowing: (id) => state.following.includes(id),
      toggleBoard: (id) =>
        setState((s) => ({
          ...s,
          board: s.board.some((b) => b.id === id) ? s.board.filter((b) => b.id !== id) : [...s.board, { id, tier: 'High', note: '', added: new Date().toISOString() }],
        })),
      onBoard: (id) => state.board.find((b) => b.id === id),
      updateBoard: (id, p) => setState((s) => ({ ...s, board: s.board.map((b) => (b.id === id ? { ...b, ...p } : b)) })),
      pick: (gameId, team) => setState((s) => ({ ...s, picks: { ...s.picks, [gameId]: team } })),
    };
  }, [state, ready]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
};

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider missing');
  return c;
};
