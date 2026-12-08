import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {activityElapsed} from '../stats';
import type {
  WatchActivity,
  WatchActivityKind,
  WatchDevice,
  WatchMedia,
  WatchPersistedState,
} from '../types';

const STORAGE_KEY = 'smartwing-watch-v1';

const DISCONNECTED_DEVICE: WatchDevice = {connected: false, battery: null, lock: false};
const CONNECTED_DEVICE: WatchDevice = {connected: true, battery: 86, lock: true};

const EMPTY_STATE: WatchPersistedState = {
  bound: false,
  online: false,
  device: DISCONNECTED_DEVICE,
  activity: null,
  recent: null,
  media: [],
};

interface PairResult {
  ok: boolean;
  error?: string;
}

interface WatchSessionValue extends WatchPersistedState {
  now: number;
  ready: boolean;
  toast: string | null;
  showToast: (text: string) => void;
  pair: (code: string) => Promise<PairResult>;
  unpair: () => void;
  setOnline: (online: boolean) => void;
  startActivity: (kind: WatchActivityKind) => void;
  pauseActivity: () => void;
  resumeActivity: () => void;
  addSegment: () => void;
  markMoment: (note?: string) => void;
  finishActivity: () => void;
  capture: () => void;
  saveRecording: () => void;
  toggleFavorite: (id: string) => void;
}

const WatchSessionContext = createContext<WatchSessionValue | null>(null);

function makeActivity(kind: WatchActivityKind): WatchActivity {
  return {
    id: `watch-${Date.now()}`,
    kind,
    phase: 'execute',
    startedAt: Date.now(),
    elapsedBase: 0,
    runningSince: Date.now(),
    captures: 0,
    splits: [],
    marks: [],
  };
}

function nextMedia(kind: WatchActivity['kind'], mediaKind: WatchMedia['kind']): WatchMedia {
  return {
    id: `media-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    at: Date.now(),
    title: mediaKind === 'video' ? '腕上录像' : kind === 'follow' ? '伴随照片' : '探路影像',
    kind: mediaKind,
    source: kind === 'follow' ? 'follow' : 'outdoor',
    favorite: false,
  };
}

/**
 * 手表端会话状态。
 *
 * 演示阶段由手表本地维护一份活动快照（手机不在线也能看）；真实接入后，
 * 这里将改为订阅 WearLink 的 snapshot，并把控制指令通过 Data Layer 发回手机。
 */
export function WatchSessionProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<WatchPersistedState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (!mounted) {return;}
        if (raw) {
          const saved = JSON.parse(raw) as Partial<WatchPersistedState>;
          setState({
            ...EMPTY_STATE,
            ...saved,
            device: saved.device ?? DISCONNECTED_DEVICE,
            media: Array.isArray(saved.media) ? saved.media : [],
          });
        }
      })
      .catch(() => {
        // 读取失败时回退到未绑定状态，不阻断手表端演示。
      })
      .finally(() => {
        if (mounted) {setReady(true);}
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) {return;}
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {
      // 本地缓存失败只影响重启后的恢复，不影响当前演示。
    });
  }, [ready, state]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) {clearTimeout(toastTimer.current);}
    },
    [],
  );

  const showToast = useCallback((text: string) => {
    if (toastTimer.current) {clearTimeout(toastTimer.current);}
    setToast(text);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const pair = useCallback(async (code: string) => {
    const clean = code.trim();
    if (!/^\d{6}$/.test(clean)) {
      return {ok: false, error: '请输入手机端显示的 6 位配对码。'};
    }
    // 演示环境没有真实手机端校验：任意 6 位数字视为手机确认通过。
    await new Promise<void>(resolve => setTimeout(resolve, 500));
    setState(prev => ({
      ...prev,
      bound: true,
      online: true,
      device: CONNECTED_DEVICE,
    }));
    return {ok: true};
  }, []);

  const unpair = useCallback(() => {
    setState(prev => ({
      ...prev,
      bound: false,
      online: false,
      device: DISCONNECTED_DEVICE,
      activity: null,
    }));
  }, []);

  /** 演示用：切换手机在线状态，验证表盘的“等待手机/已连接”分支。 */
  const setOnline = useCallback((online: boolean) => {
    setState(prev =>
      prev.bound
        ? {...prev, online, device: online ? CONNECTED_DEVICE : DISCONNECTED_DEVICE}
        : prev,
    );
  }, []);

  const startActivity = useCallback((kind: WatchActivityKind) => {
    setState(prev => ({...prev, activity: makeActivity(kind)}));
  }, []);

  const pauseActivity = useCallback(() => {
    setState(prev => {
      if (!prev.activity || prev.activity.phase !== 'execute') {return prev;}
      const elapsedBase = activityElapsed(prev.activity);
      return {
        ...prev,
        activity: {...prev.activity, phase: 'paused', elapsedBase, runningSince: undefined},
      };
    });
  }, []);

  const resumeActivity = useCallback(() => {
    setState(prev => {
      if (!prev.activity || prev.activity.phase !== 'paused') {return prev;}
      return {
        ...prev,
        activity: {...prev.activity, phase: 'execute', runningSince: Date.now()},
      };
    });
  }, []);

  const addSegment = useCallback(() => {
    setState(prev => {
      if (!prev.activity) {return prev;}
      const at = activityElapsed(prev.activity);
      return {
        ...prev,
        activity: {...prev.activity, splits: [...prev.activity.splits, at]},
      };
    });
  }, []);

  const markMoment = useCallback((note?: string) => {
    setState(prev => {
      if (!prev.activity) {return prev;}
      const at = Date.now();
      return {
        ...prev,
        activity: {
          ...prev.activity,
          lastMark: at,
          marks: [...prev.activity.marks, {at, note}],
        },
      };
    });
  }, []);

  const finishActivity = useCallback(() => {
    setState(prev => {
      if (!prev.activity) {return prev;}
      const elapsedBase = activityElapsed(prev.activity);
      const finished: WatchActivity = {
        ...prev.activity,
        phase: 'done',
        elapsedBase,
        runningSince: undefined,
      };
      return {...prev, activity: null, recent: finished};
    });
  }, []);

  const capture = useCallback(() => {
    setState(prev => {
      if (!prev.activity) {return prev;}
      const at = Date.now();
      return {
        ...prev,
        activity: {...prev.activity, captures: prev.activity.captures + 1, lastCapture: at},
        media: [nextMedia(prev.activity.kind, 'photo'), ...prev.media].slice(0, 24),
      };
    });
  }, []);

  const saveRecording = useCallback(() => {
    setState(prev => {
      if (!prev.activity) {return prev;}
      return {
        ...prev,
        media: [nextMedia(prev.activity.kind, 'video'), ...prev.media].slice(0, 24),
      };
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      media: prev.media.map(item =>
        item.id === id ? {...item, favorite: !item.favorite} : item,
      ),
    }));
  }, []);

  const value = useMemo<WatchSessionValue>(
    () => ({
      ...state,
      now,
      ready,
      toast,
      showToast,
      pair,
      unpair,
      setOnline,
      startActivity,
      pauseActivity,
      resumeActivity,
      addSegment,
      markMoment,
      finishActivity,
      capture,
      saveRecording,
      toggleFavorite,
    }),
    [
      state,
      now,
      ready,
      toast,
      showToast,
      pair,
      unpair,
      setOnline,
      startActivity,
      pauseActivity,
      resumeActivity,
      addSegment,
      markMoment,
      finishActivity,
      capture,
      saveRecording,
      toggleFavorite,
    ],
  );

  return <WatchSessionContext.Provider value={value}>{children}</WatchSessionContext.Provider>;
}

export function useWatchSession(): WatchSessionValue {
  const value = useContext(WatchSessionContext);
  if (!value) {
    throw new Error('useWatchSession 必须在 WatchSessionProvider 内使用');
  }
  return value;
}
