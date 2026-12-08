/**
 * 领域模型定义。
 *
 * 任务（Task）是 App 的核心聚合根：一次伴随、一次探路、一次查找都对应一条任务记录，
 * 通过 phase 驱动时间线与状态反馈，通过 events 保留可追溯的执行经过。
 */

export type TaskKind = 'follow' | 'explore' | 'find' | 'approach' | 'patrol';

export type TaskPhase =
  | 'prepare'
  | 'search'
  | 'execute'
  | 'paused'
  | 'returning'
  | 'done'
  | 'failed'
  | 'cancelled'
  | 'aborted';

export type SceneKey = 'home' | 'follow' | 'outdoor';

export type DevicePreset = 'ready' | 'offline' | 'battery' | 'position';

export type OutcomePreset = 'normal' | 'missing' | 'approach' | 'lost';

export type PermissionKey = 'location' | 'camera';

export interface TaskEvent {
  phase?: TaskPhase;
  /** 毫秒时间戳。 */
  at: number;
  label?: string;
}

export interface TaskMoment {
  id: string;
  at: number;
  kind: 'photo' | 'note' | 'return' | 'mark';
  src?: SceneKey;
  note?: string;
  position?: string;
}

export interface Task {
  id: string;
  kind: TaskKind;
  target: string;
  scene: SceneKey;
  phase: TaskPhase;
  created: number;
  doneAt?: number;
  events: TaskEvent[];
  /** 伴随设置 */
  mode?: '后跟' | '侧跟' | '定点等待';
  distance?: '近' | '中' | '远';
  activityName?: string;
  /** 素材 */
  captures: number;
  shortClip?: boolean;
  recording?: boolean;
  moments?: TaskMoment[];
  /** 结果 */
  note?: string;
  image?: SceneKey;
  position?: string;
  point?: [number, number];
  geoPoint?: [number, number, number];
  command?: string;
  /** 查找范围，如"客厅""全屋" */
  scope?: string;
  outcome?: OutcomePreset;
  exploreLeg?: 'upload' | 'done';
  cameraAllowed?: boolean;
  /** 父伴随与子探路的关联 */
  parentFollow?: string;
  scoutId?: string;
  suspendedPhase?: TaskPhase;
  focus?: string;
  retryOf?: string;
}

export interface MemoryItem {
  id: string;
  name: string;
  position?: string;
  scene: SceneKey;
  at: number;
  note?: string;
  point?: [number, number];
  geoPoint?: [number, number, number];
  taskId?: string;
  image?: SceneKey;
  observed?: boolean;
  kind?: 'risk';
}

export interface TripCheckItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TripPhoto {
  id: string;
  src: SceneKey;
  caption: string;
  taskId?: string;
  at: number;
  highlight?: boolean;
}

export interface Trip {
  id: string;
  name: string;
  date: string;
  style: 'outdoor' | 'follow' | 'home';
  notes: string;
  photos: TripPhoto[];
  shootList: TripCheckItem[];
  packList: TripCheckItem[];
  places: { id: string; name: string; position: string }[];
}

export interface PersistedState {
  device: DevicePreset;
  outcome: OutcomePreset;
  permissions: Record<PermissionKey, boolean>;
  tasks: Task[];
  memories: MemoryItem[];
  trips: Trip[];
}

export interface UserDraft {
  kind: TaskKind;
  target: string;
  scene: SceneKey;
  point?: [number, number];
  geoPoint?: [number, number, number];
  mode?: '后跟' | '侧跟' | '定点等待';
  distance?: '近' | '中' | '远';
  activityName?: string;
  command?: string;
  scope?: string;
  referencePhoto?: boolean;
  focus?: string;
  cameraAllowed?: boolean;
  parentFollow?: string;
}

export interface DeviceState {
  connected: boolean;
  battery: number | null;
  fix: boolean;
  signal: string;
}
