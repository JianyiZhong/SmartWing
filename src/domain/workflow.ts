/**
 * 任务领域逻辑（纯函数，方便单独测试）。
 *
 * 这里刻意把"演示状态机"与 UI 分离：页面只负责展示和触发意图，
 * 任务如何推进、何时完成、失败原因如何生成，都由本文件决定。
 */
import {
  DevicePreset,
  DeviceState,
  MemoryItem,
  OutcomePreset,
  SceneKey,
  Task,
  TaskKind,
  TaskMoment,
  TaskPhase,
  UserDraft,
} from '../types';
import { activePhases } from '../data/scenes';

export const deviceStates: Record<DevicePreset, DeviceState> = {
  ready: { connected: true, battery: 86, fix: true, signal: '良好' },
  offline: { connected: false, battery: null, fix: false, signal: '未连接' },
  battery: { connected: true, battery: 12, fix: true, signal: '良好' },
  position: { connected: true, battery: 86, fix: false, signal: '良好' },
};

/** 演示用初始记录，时间相对当前时刻，保证每次运行都像"刚刚发生"。 */
export function createSeedTasks(now = Date.now()): Task[] {
  const at = (hours: number) => now - hours * 3600000;
  return [
    {
      id: 'sample-follow',
      kind: 'follow',
      target: '徒步者',
      scene: 'follow',
      phase: 'done',
      mode: '后跟',
      distance: '中',
      captures: 1,
      created: at(1),
      doneAt: at(0.92),
      note: '伴随演示已结束，样例照片与任务事件已归档。',
      image: 'follow',
      position: '未记录实际地点',
      events: [
        { phase: 'execute', at: at(1) },
        { label: '采集演示照片', at: at(0.96) },
        { phase: 'done', at: at(0.92) },
      ],
    },
    {
      id: 'sample-cup',
      kind: 'find',
      target: '白色杯子',
      scene: 'home',
      phase: 'done',
      captures: 0,
      created: at(0.4),
      doneAt: at(0.4),
      note: '找到与描述匹配的白色杯子。',
      image: 'home',
      position: '客厅 · 茶几',
      events: [
        { phase: 'search', at: at(0.405) },
        { phase: 'done', at: at(0.4) },
      ],
    },
    {
      id: 'sample-trip',
      kind: 'explore',
      target: '示意目的地',
      scene: 'outdoor',
      phase: 'done',
      captures: 0,
      created: at(2),
      doneAt: at(2),
      note: '演示观察范围内记录到河道与碎石岸线。',
      image: 'outdoor',
      point: [0.63, 0.42],
      position: '离线示意选区',
      events: [
        { phase: 'execute', at: at(2.01) },
        { phase: 'done', at: at(2) },
      ],
    },
    {
      id: 'sample-pack',
      kind: 'approach',
      target: '蓝色背包',
      scene: 'outdoor',
      phase: 'failed',
      captures: 0,
      created: at(24),
      doneAt: at(24),
      note: '已找到目标，接近未完成。演示路径受阻。',
      image: 'follow',
      position: '未记录实际地点',
      events: [
        { phase: 'search', at: at(24.01) },
        { phase: 'failed', at: at(24) },
      ],
    },
  ];
}

export function isActive(task?: Task | null): boolean {
  return Boolean(task && activePhases.includes(task.phase));
}

/** 当前主任务：优先未挂起探路的进行中任务，其次被探路暂停的伴随。 */
export function pickActiveTask(tasks: Task[]): Task | undefined {
  return (
    tasks.find(task => activePhases.includes(task.phase) && !task.scoutId && task.phase !== 'paused') ||
    tasks.find(task => task.phase === 'paused' && task.scoutId)
  );
}

export function advanceTask(task: Task, phase: TaskPhase, extras: Partial<Task> = {}): Task {
  const at = Date.now();
  return {
    ...task,
    ...extras,
    phase,
    events: [...task.events, { phase, at }],
    ...(activePhases.includes(phase) ? {} : { doneAt: at }),
  };
}

export function blockers(device: DeviceState): string[] {
  const reasons: string[] = [];
  if (!device.connected) {
    reasons.push('设备未连接');
  }
  if (device.battery !== null && device.battery < 20) {
    reasons.push('电量低于演示启动阈值（20%）');
  }
  if (device.connected && !device.fix) {
    reasons.push('定位失败');
  }
  return reasons;
}

export interface ParsedCommand {
  draft?: UserDraft;
  error?: string;
}

/** 离线语义解析：抽取"动作 + 目标 + 场景"，与产品说明书 A02 对应。 */
export function parseCommand(raw: string, scene: SceneKey): ParsedCommand {
  const command = raw
    .trim()
    .replace(/[\s，。！？!?；;]+$/u, '')
    .replace(/^(?:请(?:帮我)?|帮我|我想让智翼|能不能)\s*/u, '');
  if (!command) {
    return { error: '请先描述动作和目标，例如「找一下白色杯子」。' };
  }
  if (/(?:然后|并且|并|再|[,，、])\s*(?:搜索|查找|找|接近|靠近|前往|去|巡查)/u.test(command)) {
    return { error: '请先确认一个动作。可以先查找目标，再单独发起接近任务。' };
  }
  const find = command.match(/^(?:寻找|搜索|查找|找一找|找一下|找)\s*(.+)$/u);
  const approach = command.match(/^(?:飞到|前往|接近|靠近|到|去)\s*(.+)$/u);
  const patrol = command.match(/^巡查(?:一下)?\s*(.+)$/u);
  const kind: TaskKind | null = find ? 'find' : approach ? 'approach' : patrol ? 'patrol' : null;
  const target = (find?.[1] || approach?.[1] || patrol?.[1] || '')
    .replace(/(?:的)?(?:旁边|附近|边上|身边)$/u, '')
    .trim();
  if (
    !kind ||
    !target ||
    /^(?:目标|东西|那个|那个东西|那里|那儿|一下|它|过去|什么)$/u.test(target)
  ) {
    return {
      error: '请补充明确的动作和目标，可以加上颜色、名称或房间。比如「去蓝色背包附近」。',
    };
  }
  const detectedScene: SceneKey = /客厅|卧室|书房|厨房|杯子/u.test(target)
    ? 'home'
    : /背包|溪谷|山/u.test(target)
      ? 'outdoor'
      : scene;
  return {
    draft: {
      kind,
      target,
      scene: patrol ? 'home' : detectedScene,
      command: raw,
    },
  };
}

/** 依据任务描述生成演示结果，模拟设备回传。 */
export function resultFixture(task: Task): Partial<Task> {
  if (task.kind === 'find' && task.scope && !['客厅', '全屋'].includes(task.scope)) {
    return {};
  }
  const target = task.target.replace(/\s+/gu, '').replace(/(白色|蓝色)的/gu, '$1');
  if (task.kind === 'explore' && validGeoPoint(task.geoPoint)) {
    return { position: geoLabel(task.geoPoint) };
  }
  if (task.kind === 'explore') {
    return { image: 'outdoor', position: '离线示意终点' };
  }
  const homeTarget =
    task.kind === 'patrol'
      ? target === '客厅'
      : /^(?:客厅)?(?:的)?(?:白色杯子|茶几|桌子)$/u.test(target);
  if (homeTarget) {
    return { image: 'home', position: '客厅 · 茶几' };
  }
  if (task.kind === 'follow' || /^(?:蓝色背包|蓝背包|蓝色双肩包)$/u.test(target)) {
    return { image: 'follow', position: '未记录实际地点' };
  }
  return {};
}

export function nextDemoPhase(task: Task, outcome: OutcomePreset): Task {
  if (task.phase === 'returning') {
    return advanceTask(task, 'cancelled', { note: '演示返航完成，任务已结束。' });
  }
  if (task.phase === 'prepare') {
    return advanceTask(task, ['find', 'approach'].includes(task.kind) ? 'search' : 'execute');
  }
  const lookup = task.kind === 'find' || task.kind === 'approach';
  if (outcome === 'lost') {
    return advanceTask(task, 'aborted', {
      note: '演示连接中断，任务已中止。设备处置状态待回传。',
    });
  }
  const fixture = resultFixture(task);
  if (task.phase === 'search') {
    if (!fixture.image || outcome === 'missing') {
      return advanceTask(task, 'failed', { note: '搜索范围内未找到匹配目标。' });
    }
    if (task.kind === 'approach') {
      return advanceTask(task, 'execute', { ...fixture, note: '已找到目标，正在模拟接近。' });
    }
    return advanceTask(task, 'done', { ...fixture, note: '找到与描述匹配的目标。' });
  }
  if (task.kind === 'approach' && outcome === 'approach') {
    return advanceTask(task, 'failed', {
      ...fixture,
      note: '已找到目标，接近未完成。演示路径受阻。',
    });
  }
  if (task.kind === 'patrol' && !fixture.image) {
    return advanceTask(task, 'failed', { note: '当前演示地图缺少这个房间的巡查数据。' });
  }
  if (task.kind === 'explore' && task.exploreLeg !== 'upload') {
    return {
      ...task,
      exploreLeg: 'upload',
      events: [
        ...task.events,
        { at: Date.now(), label: '模拟抵达目的地，正在整理点云与航迹' },
      ],
    };
  }
  const complete: Partial<Record<TaskKind, string>> = {
    explore: validGeoPoint(task.geoPoint)
      ? '已完成探索流程演示。暂无所选位置的实地影像和观测数据。'
      : '示意探路完成，已收到点云、ODOM 和图像，可核对航段。',
    patrol: '已完成演示房间巡视。',
    follow: '伴随演示已结束，轨迹与任务事件已归档。',
  };
  return advanceTask(task, 'done', {
    ...fixture,
    note: lookup ? '已找到目标并到达目标附近。' : complete[task.kind],
  });
}

export function buildTask(draft: UserDraft, outcome: OutcomePreset): Task {
  return {
    ...draft,
    id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    created: Date.now(),
    phase: 'prepare',
    captures: 0,
    events: [],
    outcome,
  };
}

export function executeSeconds(task: Task, now = Date.now()): number {
  let active = false;
  let start = 0;
  let total = 0;
  for (const event of task.events) {
    if (!event.phase) {
      continue;
    }
    if (active) {
      total += Math.max(0, event.at - start);
    }
    active = event.phase === 'execute';
    start = event.at;
  }
  if (active) {
    total += Math.max(0, (task.doneAt || now) - start);
  }
  return Math.floor(total / 1000);
}

/** 从任务事件推导"沿途时刻"，供伴随日记时间轴使用。 */
export function deriveMoments(task: Task): TaskMoment[] {
  const began = task.events.find(event => event.phase === 'execute')?.at || task.created;
  const ended = task.phase === 'done' ? task.doneAt || task.events[task.events.length - 1]?.at : undefined;
  const moments: TaskMoment[] = [...(task.moments || [])];

  // 无论用户是否拍过照片，时间轴都要有"出发"与"结束"两个锚点。
  if (!moments.some(moment => moment.kind === 'note' && Math.abs(moment.at - began) < 1500)) {
    moments.push({
      id: 'start',
      at: began,
      kind: 'note',
      note: '出发',
      position: '示意跟随位置',
    });
  }
  if (
    ended &&
    !moments.some(moment => moment.kind === 'return' && Math.abs(moment.at - ended) < 1500)
  ) {
    moments.push({ id: 'end', at: ended, kind: 'return', note: '结束活动' });
  }
  // 旧记录没有 moments 字段时，从事件中补齐照片时刻。
  if (!task.moments?.length) {
    for (const event of task.events) {
      if (event.label?.includes('采集演示照片') || event.label?.includes('照片')) {
        moments.push({ id: `photo-${event.at}`, at: event.at, kind: 'photo', src: 'follow' });
      }
    }
  }
  return moments.sort((a, b) => a.at - b.at);
}

export function validGeoPoint(point?: [number, number, number] | null): boolean {
  return Boolean(
    point &&
      point.length >= 2 &&
      Number.isFinite(point[0]) &&
      Number.isFinite(point[1]) &&
      Math.abs(point[0]) <= 180 &&
      Math.abs(point[1]) <= 90,
  );
}

export function geoLabel(point?: [number, number, number]): string {
  if (!validGeoPoint(point)) {
    return '未选择位置';
  }
  return `GCJ-02 · ${point![1].toFixed(5)}, ${point![0].toFixed(5)}`;
}

export function displayName(task: Task): string {
  if (task.kind === 'follow' && task.activityName) {
    return task.activityName;
  }
  if (task.kind === 'follow') {
    return '伴随日记';
  }
  if (task.kind === 'find') {
    return `查找${task.target}`;
  }
  if (task.kind === 'approach') {
    return `接近${task.target}`;
  }
  if (task.kind === 'patrol') {
    return `巡查${task.target}`;
  }
  return task.target;
}

/** 活动根记录：一次伴随连同途中探路只算一次活动。 */
export function activityRoots(tasks: Task[], memories: MemoryItem[] = []): Task[] {
  const roots = new Map<string, { task: Task; at: number }>();
  for (const task of tasks) {
    const parent = task.parentFollow ? tasks.find(item => item.id === task.parentFollow) : undefined;
    const root = parent || task;
    const at = task.doneAt || task.events[task.events.length - 1]?.at || task.created;
    const prior = roots.get(root.id);
    if (!prior || at > prior.at) {
      roots.set(root.id, { task: root, at });
    }
  }
  // memories 参数保留给未来按空间记忆聚合活动，目前不参与排序。
  void memories;
  return [...roots.values()].sort((a, b) => b.at - a.at).map(item => item.task);
}

export function activityCaption(task: Task, tasks: Task[]): string {
  const scouts = tasks.filter(item => item.parentFollow === task.id).length;
  if (task.kind === 'follow') {
    return [
      task.captures ? `${task.captures} 张照片` : '伴随时刻',
      scouts ? `${scouts} 次途中探路` : '',
      task.shortClip ? '活动短片' : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }
  if (task.kind === 'explore') {
    return task.phase === 'done' ? '查看探路回传与路段影像' : statusText(task);
  }
  return task.position || statusText(task);
}

function statusText(task: Task): string {
  return (
    {
      prepare: '准备中',
      search: '搜索中',
      execute: '执行中',
      paused: '已暂停',
      returning: '返航中',
      done: '已完成',
      failed: '未完成',
      cancelled: '已取消',
      aborted: '安全中止',
    }[task.phase] || task.phase
  );
}

