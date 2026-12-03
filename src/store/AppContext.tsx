/**
 * 全局应用状态。
 *
 * 采用 React Context + useReducer：
 * - 单例状态便于首页、伴随、记录、设备设置共享同一份任务数据；
 * - 所有副作用（持久化、演示状态机定时器）集中在 Provider，页面保持无副作用；
 * - 任务推进由纯函数 nextDemoPhase 决定，便于后续替换成真实设备遥测。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  DeviceState,
  MemoryItem,
  OutcomePreset,
  PermissionKey,
  PersistedState,
  Task,
  Trip,
  UserDraft,
} from '../types';
import {
  activePhases,
  deviceLabels,
  statusNames,
} from '../data/scenes';
import {
  advanceTask,
  buildTask,
  createSeedTasks,
  deviceStates,
  nextDemoPhase,
  pickActiveTask,
} from '../domain/workflow';
import { navigate } from '../navigation/ref';

const STORAGE_KEY = 'smartwing-app-v1';

interface StoreState extends PersistedState {
  hydrated: boolean;
}

type Action =
  | { type: 'hydrate'; payload: PersistedState }
  | { type: 'device'; payload: PersistedState['device'] }
  | { type: 'outcome'; payload: OutcomePreset }
  | { type: 'permission'; payload: { key: PermissionKey; value: boolean } }
  | { type: 'tasks'; payload: Task[] }
  | { type: 'task'; payload: Task }
  | { type: 'memories'; payload: MemoryItem[] }
  | { type: 'memory'; payload: MemoryItem }
  | { type: 'trips'; payload: Trip[] }
  | { type: 'trip'; payload: Trip }
  | { type: 'reset'; payload: PersistedState };

const initialState: StoreState = {
  hydrated: false,
  device: 'ready',
  outcome: 'normal',
  permissions: { location: false, camera: false },
  tasks: [],
  memories: [],
  trips: [],
};

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case 'hydrate':
      return { ...action.payload, hydrated: true };
    case 'device':
      return { ...state, device: action.payload };
    case 'outcome':
      return { ...state, outcome: action.payload };
    case 'permission':
      return {
        ...state,
        permissions: { ...state.permissions, [action.payload.key]: action.payload.value },
      };
    case 'tasks':
      return { ...state, tasks: action.payload };
    case 'task':
      return {
        ...state,
        tasks: state.tasks.map(task => (task.id === action.payload.id ? action.payload : task)),
      };
    case 'memories':
      return { ...state, memories: action.payload };
    case 'memory':
      return { ...state, memories: [action.payload, ...state.memories].slice(0, 40) };
    case 'trips':
      return { ...state, trips: action.payload };
    case 'trip':
      return {
        ...state,
        trips: state.trips.map(trip => (trip.id === action.payload.id ? action.payload : trip)),
      };
    case 'reset':
      return { ...action.payload, hydrated: true };
    default:
      return state;
  }
}

export interface AssistantRequest {
  context: 'home' | 'outdoor' | 'overview';
  prefill?: string;
}

export interface AppContextValue {
  state: StoreState;
  device: DeviceState;
  activeTask?: Task;
  lock: { label: string; icon: string; tone: 'locked' | 'unlocked' | 'unknown' };
  assistant: AssistantRequest | null;
  draft: UserDraft | null;
  toastMessage: { id: number; text: string } | null;
  totalFollowSeconds: number;
  openAssistant: (request?: AssistantRequest) => void;
  closeAssistant: () => void;
  requestConfirm: (draft: UserDraft) => void;
  closeConfirm: () => void;
  startTask: (draft: UserDraft) => Task;
  controlTask: (taskId: string, control: 'pause' | 'resume' | 'return' | 'cancel' | 'finish') => void;
  capture: (taskId: string) => void;
  toggleRecord: (taskId: string) => void;
  setDevice: (preset: PersistedState['device']) => void;
  setOutcome: (outcome: OutcomePreset) => void;
  setPermission: (key: PermissionKey, value: boolean) => void;
  saveMemory: (item: Omit<MemoryItem, 'id' | 'at'>) => void;
  saveTrip: (trip: Trip) => void;
  addTrip: (style: Trip['style']) => Trip;
  resetDemo: () => void;
  showToast: (text: string) => void;
  navigateToTask: (task: Task) => void;
  getTask: (id: string) => Task | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

const defaultPersisted = (): PersistedState => ({
  device: 'ready',
  outcome: 'normal',
  permissions: { location: false, camera: false },
  tasks: createSeedTasks(),
  memories: [],
  trips: [],
});

function tasksAfterReload(tasks: Task[]): Task[] {
  // 与网页 Demo 一致：刷新后不保留"飞行中"的假状态，避免出现无法收敛的任务。
  return tasks.map(task =>
    activePhases.includes(task.phase) && task.phase !== 'paused'
      ? advanceTask(task, 'aborted', { note: '页面重新加载，演示任务已中止。' })
      : task,
  );
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [assistant, setAssistant] = useState<AssistantRequest | null>(null);
  const [draft, setDraft] = useState<UserDraft | null>(null);
  const [toastMessage, setToastMessage] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((text: string) => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    setToastMessage({ id: Date.now(), text });
    toastTimer.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  // 读取本机记录。
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const saved = raw ? (JSON.parse(raw) as PersistedState) : null;
        const next: PersistedState = saved
          ? {
              ...defaultPersisted(),
              ...saved,
              permissions: { ...defaultPersisted().permissions, ...saved.permissions },
              tasks: tasksAfterReload(Array.isArray(saved.tasks) ? saved.tasks : []),
              memories: Array.isArray(saved.memories) ? saved.memories : [],
              trips: Array.isArray(saved.trips) ? saved.trips : [],
            }
          : defaultPersisted();
        if (mounted) {
          dispatch({ type: 'hydrate', payload: next });
        }
      } catch {
        if (mounted) {
          dispatch({ type: 'hydrate', payload: defaultPersisted() });
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // 持久化：任务、偏好、记忆、行程。
  useEffect(() => {
    if (!state.hydrated) {
      return;
    }
    const payload: PersistedState = {
      device: state.device,
      outcome: state.outcome,
      permissions: state.permissions,
      tasks: state.tasks,
      memories: state.memories,
      trips: state.trips,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {
      // 存储失败不阻断演示，仅丢失跨启动记录。
    });
  }, [
    state.hydrated,
    state.device,
    state.outcome,
    state.permissions,
    state.tasks,
    state.memories,
    state.trips,
  ]);

  const device = deviceStates[state.device];
  const activeTask = useMemo(() => pickActiveTask(state.tasks), [state.tasks]);
  const tasksRef = useRef(state.tasks);
  useEffect(() => {
    tasksRef.current = state.tasks;
  }, [state.tasks]);

  const lock = useMemo(() => {
    if (!device.connected) {
      return { label: '状态未知', icon: 'lock', tone: 'unknown' as const };
    }
    const flying = activeTask?.events.some(
      event => event.phase === 'search' || event.phase === 'execute',
    );
    return flying
      ? { label: '已解锁', icon: 'lockOpen', tone: 'unlocked' as const }
      : { label: '已锁定', icon: 'lock', tone: 'locked' as const };
  }, [device.connected, activeTask]);

  const totalFollowSeconds = useMemo(
    () =>
      state.tasks.reduce((sum, task) => {
        if (task.kind !== 'follow' || task.phase !== 'done') {
          return sum;
        }
        const began = task.events.find(event => event.phase === 'execute')?.at || task.created;
        const ended = task.doneAt || task.created;
        return sum + Math.max(0, Math.floor((ended - began) / 1000));
      }, 0),
    [state.tasks],
  );

  // 演示状态机：按阶段推进任务，模拟设备回传。
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const watchTask = activeTask;
  useEffect(() => {
    if (!state.hydrated || !watchTask) {
      return;
    }
    const phase = watchTask.phase;
    if (phase === 'paused') {
      return;
    }
    if (watchTask.kind === 'follow' && phase === 'execute') {
      // 伴随任务在执行阶段由用户控制结束，不自动推进。
      return;
    }
    const delay =
      phase === 'prepare'
        ? watchTask.kind === 'follow'
          ? 3200
          : 1500
        : phase === 'search'
          ? 3300
          : phase === 'execute'
            ? watchTask.kind === 'explore' && watchTask.exploreLeg !== 'upload'
              ? 6500
              : 2400
            : phase === 'returning'
              ? 1800
              : 0;
    if (!delay) {
      return;
    }
    timer.current = setTimeout(() => {
      // 使用最新任务快照，避免定时器闭包覆盖用户刚刚拍摄的照片。
      const latest = tasksRef.current.find(task => task.id === watchTask.id);
      if (!latest || latest.phase !== phase) {
        return;
      }
      const next = nextDemoPhase(latest, state.outcome);
      dispatch({
        type: 'tasks',
        payload: tasksRef.current.map(task => (task.id === latest.id ? next : task)),
      });
      if (next.phase === 'aborted' && state.outcome === 'lost') {
        dispatch({ type: 'device', payload: 'offline' });
        showToast('设备连接中断，任务已中止');
      }
    }, delay);
    return () => {
      if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
    // state.tasks 故意不放进依赖：只按任务 id/阶段变化重排定时器，避免拍照等操作重置倒计时。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hydrated, watchTask?.id, watchTask?.phase, watchTask?.exploreLeg, state.outcome]);

  const updateTask = useCallback((task: Task) => {
    dispatch({ type: 'task', payload: task });
  }, []);

  const openAssistant = useCallback((request?: AssistantRequest) => {
    setAssistant(request || { context: 'overview' });
  }, []);

  const closeAssistant = useCallback(() => setAssistant(null), []);
  const requestConfirm = useCallback((nextDraft: UserDraft) => {
    setAssistant(null);
    setDraft(nextDraft);
  }, []);
  const closeConfirm = useCallback(() => setDraft(null), []);

  const startTask = useCallback(
    (nextDraft: UserDraft): Task => {
      const parent = pickActiveTask(state.tasks);
      const scoutParent =
        nextDraft.kind === 'explore' && parent?.kind === 'follow' && parent.phase === 'execute'
          ? parent
          : undefined;
      const created = buildTask(
        {
          ...nextDraft,
          parentFollow: scoutParent?.id,
          cameraAllowed: nextDraft.cameraAllowed ?? state.permissions.camera,
        },
        state.outcome,
      );
      const nextTasks = scoutParent
        ? state.tasks.map(task =>
            task.id === scoutParent.id
              ? advanceTask(task, 'paused', {
                  scoutId: created.id,
                  suspendedPhase: 'execute',
                  recording: false,
                  note: '伴随已暂停，无人机正在探路。',
                })
              : task,
          )
        : state.tasks;
      dispatch({ type: 'tasks', payload: [created, ...nextTasks] });
      setDraft(null);
      if (created.kind === 'follow') {
        navigate('FollowSession', { taskId: created.id });
      } else {
        navigate('TaskDetail', { taskId: created.id });
      }
      return created;
    },
    [state.tasks, state.outcome, state.permissions.camera],
  );

  const controlTask = useCallback(
    (
      taskId: string,
      control: 'pause' | 'resume' | 'return' | 'cancel' | 'finish',
    ) => {
      const task = state.tasks.find(item => item.id === taskId);
      if (!task) {
        return;
      }
      if (!activePhases.includes(task.phase)) {
        return;
      }
      if (
        task.scoutId &&
        state.tasks.some(
          item =>
            item.id === task.scoutId && activePhases.includes(item.phase),
        )
      ) {
        showToast('无人机正在探路，请在探路页操作');
        return;
      }
      if (control === 'pause') {
        updateTask(
          advanceTask(task, 'paused', {
            suspendedPhase: task.phase,
            note: '演示任务已暂停。',
          }),
        );
      } else if (control === 'resume') {
        updateTask(
          advanceTask(task, task.suspendedPhase || 'execute', {
            scoutId: undefined,
            note: '已继续任务。',
          }),
        );
      } else if (control === 'return' || control === 'cancel') {
        const returning = control === 'return';
        updateTask(
          advanceTask(task, returning ? 'returning' : 'cancelled', {
            note: returning ? '模拟返航中。' : '用户已取消本次任务。',
          }),
        );
      } else if (control === 'finish' && task.kind === 'follow') {
        updateTask(
          advanceTask(task, 'done', {
            image: task.captures ? 'follow' : task.image,
            position: task.captures ? '山脊步道 · 示意' : '未记录实际地点',
            recording: false,
            shortClip: Boolean(task.shortClip || task.recording),
            note: '伴随演示已结束，已整理素材与任务事件。',
          }),
        );
        showToast(statusNames.done);
      }
    },
    [state.tasks, updateTask, showToast],
  );

  const capture = useCallback(
    (taskId: string) => {
      const task = state.tasks.find(item => item.id === taskId);
      if (!task || task.phase !== 'execute') {
        showToast('当前无法采集影像。');
        return;
      }
      if (!(task.cameraAllowed || state.permissions.camera)) {
        showToast('尚未授权本次演示使用拍摄。');
        return;
      }
      const at = Date.now();
      const moment = {
        id: `photo-${at}`,
        at,
        kind: 'photo' as const,
        src: 'follow' as const,
        position: '示意跟随位置',
      };
      updateTask({
        ...task,
        captures: task.captures + 1,
        moments: [...(task.moments || []), moment],
        events: [...task.events, { at, label: '采集演示照片' }],
      });
      showToast('已采集 1 张示意照片');
    },
    [state.tasks, state.permissions.camera, updateTask, showToast],
  );

  const toggleRecord = useCallback(
    (taskId: string) => {
      const task = state.tasks.find(item => item.id === taskId);
      if (!task || task.phase !== 'execute') {
        return;
      }
      const starting = !task.recording;
      updateTask({
        ...task,
        recording: starting,
        shortClip: Boolean(task.shortClip || !starting),
        events: [
          ...task.events,
          { at: Date.now(), label: starting ? '模拟录制开始' : '样例短片已归档' },
        ],
      });
      showToast(starting ? '开始录制示意短片' : '已归档 1 段短片');
    },
    [state.tasks, updateTask, showToast],
  );

  const setDevice = useCallback(
    (preset: PersistedState['device']) => {
      const active = pickActiveTask(state.tasks);
      dispatch({ type: 'device', payload: preset });
      if (preset !== 'ready' && active && active.phase !== 'paused') {
        updateTask(
          advanceTask(active, 'aborted', {
            note: `${deviceLabels[preset]}，演示任务已安全中止。设备处置状态待回传。`,
          }),
        );
      }
    },
    [state.tasks, updateTask],
  );

  const saveMemory = useCallback(
    (item: Omit<MemoryItem, 'id' | 'at'>) => {
      dispatch({
        type: 'memory',
        payload: { ...item, id: `memory-${Date.now()}`, at: Date.now() },
      });
      showToast('已保存到空间记忆');
    },
    [showToast],
  );

  const saveTrip = useCallback((trip: Trip) => {
    dispatch({ type: 'trip', payload: trip });
  }, []);

  const addTrip = useCallback(
    (style: Trip['style']): Trip => {
      const today = new Date();
      const trip: Trip = {
        id: `trip-${Date.now()}`,
        name: '下一次出发',
        date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
          today.getDate(),
        ).padStart(2, '0')}`,
        style,
        notes: '',
        photos: [],
        shootList: [
          { id: 's1', text: '开场环境', done: false },
          { id: 's2', text: '沿途细节', done: false },
          { id: 's3', text: '结束合影', done: false },
        ],
        packList: [
          { id: 'p1', text: '无人机与备用电池', done: false },
          { id: 'p2', text: '饮用水', done: false },
          { id: 'p3', text: '充电宝', done: false },
        ],
        places: [],
      };
      dispatch({ type: 'trips', payload: [trip, ...state.trips] });
      return trip;
    },
    [state.trips],
  );

  const resetDemo = useCallback(() => {
    dispatch({ type: 'reset', payload: defaultPersisted() });
    showToast('演示数据已重置');
  }, [showToast]);

  const navigateToTask = useCallback((task: Task) => {
    if (task.kind === 'follow' && activePhases.includes(task.phase)) {
      navigate('FollowSession', { taskId: task.id });
      return;
    }
    navigate('TaskDetail', { taskId: task.id });
  }, []);

  const getTask = useCallback(
    (id: string) => state.tasks.find(task => task.id === id),
    [state.tasks],
  );

  const value: AppContextValue = {
    state,
    device,
    activeTask,
    lock,
    assistant,
    draft,
    toastMessage,
    totalFollowSeconds,
    openAssistant,
    closeAssistant,
    requestConfirm,
    closeConfirm,
    startTask,
    controlTask,
    capture,
    toggleRecord,
    setDevice,
    setOutcome: outcome => dispatch({ type: 'outcome', payload: outcome }),
    setPermission: (key, value) =>
      dispatch({ type: 'permission', payload: { key, value } }),
    saveMemory,
    saveTrip,
    addTrip,
    resetDemo,
    showToast,
    navigateToTask,
    getTask,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) {
    throw new Error('useApp 必须在 AppProvider 内使用');
  }
  return value;
}



