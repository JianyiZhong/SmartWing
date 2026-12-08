/** 场景、图标与文案配置。 */
import { ImageSourcePropType } from 'react-native';
import { SceneKey, TaskKind, TaskPhase } from '@smartwing/core-model';

export interface SceneInfo {
  key: SceneKey;
  title: string;
  short: string;
  description: string;
  image: ImageSourcePropType;
}

export const images = {
  home: require('../assets/images/home.jpg'),
  follow: require('../assets/images/follow.jpg'),
  outdoor: require('../assets/images/outdoor.jpg'),
  hero: require('../assets/images/hero.jpg'),
  drone: require('../assets/images/smartwing-one.png'),
};

export const scenes: Record<SceneKey, SceneInfo> = {
  home: {
    key: 'home',
    title: '家庭智能助手',
    short: '家庭',
    description: '室内找物与巡查',
    image: images.home,
  },
  follow: {
    key: 'follow',
    title: '伴随记录',
    short: '伴随',
    description: '跟随拍摄，回顾影像与轨迹',
    image: images.follow,
  },
  outdoor: {
    key: 'outdoor',
    title: '户外安全探索',
    short: '探索',
    description: '选择目的地，由无人机先行探路',
    image: images.outdoor,
  },
};

export const sceneList = [scenes.follow, scenes.outdoor, scenes.home];

export const taskKindNames: Record<TaskKind, string> = {
  find: '目标查找',
  approach: '目标接近',
  patrol: '房间巡查',
  follow: '伴随记录',
  explore: '目的地探路',
};

export const archiveGroups: Record<
  TaskKind,
  { name: string; symbol: string; description: string }
> = {
  follow: { name: '伴随记录', symbol: 'video', description: '跟随拍摄与沿途时刻' },
  explore: { name: '户外探索', symbol: 'mountain', description: '目的地探路与回传' },
  find: { name: '物品查找', symbol: 'scan', description: '按语义查找目标' },
  approach: { name: '近距观察', symbol: 'navigation', description: '接近目标并观察' },
  patrol: { name: '空间巡查', symbol: 'house', description: '房间巡视' },
};

export const statusNames: Record<TaskPhase, string> = {
  prepare: '准备中',
  search: '搜索中',
  execute: '执行中',
  paused: '已暂停',
  returning: '返航中',
  done: '已完成',
  failed: '未完成',
  cancelled: '已取消',
  aborted: '安全中止',
};

export const activePhases: TaskPhase[] = [
  'prepare',
  'search',
  'execute',
  'paused',
  'returning',
];

export const actionIcon: Record<TaskKind, string> = {
  find: 'scan',
  approach: 'navigation',
  patrol: 'house',
  follow: 'video',
  explore: 'map',
};

export const deviceLabels = {
  ready: '正常',
  offline: '设备未连接',
  battery: '电量过低',
  position: '定位失败',
};

export const outcomeLabels = {
  normal: '正常流程',
  missing: '未找到目标',
  approach: '找到目标，接近未完成',
  lost: '搜索中设备失联',
};

export const followModes = ['后跟', '侧跟', '定点等待'] as const;
export const followDistances = ['近', '中', '远'] as const;

export const indoorRooms: Record<
  string,
  { center: [number, number]; bounds: [number, number, number, number] }
> = {
  客厅: { center: [0.5, 0.73], bounds: [0.22, 0.55, 0.79, 0.85] },
  卧室: { center: [0.35, 0.39], bounds: [0.23, 0.24, 0.48, 0.52] },
  书房: { center: [0.65, 0.39], bounds: [0.5, 0.24, 0.77, 0.52] },
};

/** 户外示意地图的关键点位（归一化坐标）。 */
export const mapPoints = {
  outdoor: {
    drone: [0.27, 0.68] as [number, number],
    mark: [0.67, 0.35] as [number, number],
    north: [0.09, 0.88] as [number, number],
  },
  home: {
    mark: [0.54, 0.63] as [number, number],
  },
};

export const sceneCommands: Record<string, [string, string, string][]> = {
  home: [
    ['找一下白色杯子', '找白色杯子', 'scan'],
    ['去客厅桌子旁边', '接近客厅桌子', 'navigation'],
    ['巡查客厅', '巡查客厅', 'house'],
  ],
  outdoor: [
    ['找一下蓝色背包', '找蓝色背包', 'scan'],
    ['去蓝色背包附近', '接近蓝色背包', 'navigation'],
  ],
};

export const defaultCommands: [string, string, string][] = [
  sceneCommands.home[0],
  sceneCommands.outdoor[1],
  sceneCommands.home[2],
];

export const qaEvidence: Record<SceneKey, string> = {
  home: '画面中可见白色杯子，放在浅色茶几上。背景可见沙发。杯子的材质和具体尺寸无法从画面确认。',
  follow: '画面中可见一名背蓝色背包的人，位于户外步道上。背包品牌和行人身份无法从画面确认。',
  outdoor:
    '画面中可见蜿蜒的河道、林地和碎石岸线。当前水深、地面承载能力和徒步通行条件需要现场核实。',
};
