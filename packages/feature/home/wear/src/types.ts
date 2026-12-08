import type { TaskKind } from '@smartwing/core-model';

/** 手表端只承载伴随记录与户外探路两类活动。 */
export type WatchActivityKind = Extract<TaskKind, 'follow' | 'explore'>;

export type WatchActivityPhase = 'execute' | 'paused' | 'done';

export interface WatchMark {
  at: number;
  note?: string;
}

/**
 * 手表端活动。
 *
 * 手机端的完整 Task 还包含结果、事件、权限等字段；手表只保留抬腕时需要展示的
 * 最小集合，通过 WearLink 同步时也只传这些字段，避免在蓝牙链路上传输大对象。
 */
export interface WatchActivity {
  id: string;
  kind: WatchActivityKind;
  phase: WatchActivityPhase;
  startedAt: number;
  /** 已累计的运行秒数（暂停时结算到这里）。 */
  elapsedBase: number;
  /** 正在运行时的起点；暂停/结束时清空。 */
  runningSince?: number;
  captures: number;
  /** 每个分段结束时的累计秒数。 */
  splits: number[];
  marks: WatchMark[];
  lastCapture?: number;
  lastMark?: number;
}

export interface WatchMedia {
  id: string;
  at: number;
  title: string;
  kind: 'photo' | 'video';
  /** 演示素材来源：伴随取景或户外探路。 */
  source: 'follow' | 'outdoor';
  favorite: boolean;
}

export interface WatchDevice {
  connected: boolean;
  battery: number | null;
  lock: boolean;
}

export interface WatchPersistedState {
  bound: boolean;
  online: boolean;
  device: WatchDevice;
  activity: WatchActivity | null;
  recent: WatchActivity | null;
  media: WatchMedia[];
}

export type WatchScreen = 'home' | 'workout' | 'viewfinder';

export type WatchSheetName = 'pair' | 'prepare' | 'recent' | 'album' | 'ai' | 'finish' | null;
