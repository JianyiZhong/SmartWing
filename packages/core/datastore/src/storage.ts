import AsyncStorage from '@react-native-async-storage/async-storage';
import { activePhases, advanceTask } from '@smartwing/core-model';
import type { PersistedState, Task } from '@smartwing/core-model';

/** 本机持久化键名，与旧版 App 保持一致，升级后仍能读到历史记录。 */
export const STORAGE_KEY = 'smartwing-app-v1';

function tasksAfterReload(tasks: Task[]): Task[] {
  // 与网页 Demo 一致：刷新后不保留“飞行中”的假状态，避免出现无法收敛的任务。
  return tasks.map(task =>
    activePhases.includes(task.phase) && task.phase !== 'paused'
      ? advanceTask(task, 'aborted', { note: '页面重新加载，演示任务已中止。' })
      : task,
  );
}

/**
 * 读取本机记录并与默认值合并。数据损坏时抛出异常，由调用方决定回退策略。
 */
export async function loadPersistedState(fallback: PersistedState): Promise<PersistedState> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  const saved = raw ? (JSON.parse(raw) as PersistedState) : null;
  if (!saved) {
    return fallback;
  }
  return {
    ...fallback,
    ...saved,
    permissions: { ...fallback.permissions, ...saved.permissions },
    tasks: tasksAfterReload(Array.isArray(saved.tasks) ? saved.tasks : []),
    memories: Array.isArray(saved.memories) ? saved.memories : [],
    trips: Array.isArray(saved.trips) ? saved.trips : [],
  };
}

/** 写入本机记录；存储失败由调用方忽略，不阻断演示。 */
export async function savePersistedState(state: PersistedState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
